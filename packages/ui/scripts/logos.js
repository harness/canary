import { createWriteStream, promises as fs } from 'fs'
import https from 'https'
import path from 'path'
import { URL } from 'url'

import { config as dotenvConfig } from 'dotenv'

import { parseCliArgs, selectByName } from './shared/cli.mjs'
import { parseMapFilenames, renderMap } from './shared/name-map.mjs'
import { sanitizeFilename } from './shared/names.mjs'
import { processLogo, processSymbol } from './shared/svg-pipeline.mjs'

// Load environment variables from .env file
dotenvConfig()

// Default configuration - Can be overridden when importing
const DEFAULT_CONFIG = {
  FIGMA_TOKEN: process.env.FIGMA_TOKEN,
  FILE_ID: process.env.FIGMA_FILE_ID,
  PAGE_NAME: process.env.FIGMA_LOGO_PAGE_NAME,
  OUTPUT_DIR: './src/components/logo-v2/logos',
  SYMBOLS_OUTPUT_DIR: './src/components/logo-v2/symbols',
  FORMAT: 'svg', // 'svg', 'png', 'jpg', 'pdf'
  SCALE: 1, // Only for raster formats
  CONCURRENT_DOWNLOADS: 10
}

// Above this many orphans in a single run, refuse to auto-delete and ask for a
// reviewed bulk cleanup instead (see pruneOrphanedLogos). Override: FORCE_PRUNE=1.
const MAX_AUTO_PRUNE = 20

class FigmaLogoDownloader {
  /**
   * @param {object} config
   * @param {{ only?: string[], dryRun?: boolean }} [options] see ./shared/cli.mjs
   */
  constructor(config, options = {}) {
    this.config = config
    this.only = options.only ?? []
    this.dryRun = Boolean(options.dryRun)
    this.baseUrl = 'https://api.figma.com/v1'
  }

  async makeRequest(endpoint) {
    return new Promise((resolve, reject) => {
      const url = `${this.baseUrl}${endpoint}`
      const options = {
        headers: {
          'X-Figma-Token': this.config.FIGMA_TOKEN,
          'User-Agent': 'Figma-Icons-Downloader/1.0'
        }
      }

      https
        .get(url, options, res => {
          let data = ''

          res.on('data', chunk => {
            data += chunk
          })

          res.on('end', () => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              try {
                resolve(JSON.parse(data))
              } catch (error) {
                reject(new Error(`Failed to parse JSON: ${error.message}`))
              }
            } else {
              reject(new Error(`Figma API error: ${res.statusCode} ${res.statusMessage}`))
            }
          })
        })
        .on('error', reject)
    })
  }

  async getFileStructure() {
    console.log('📄 Fetching file structure...')
    return this.makeRequest(`/files/${this.config.FILE_ID}`)
  }

  async getImageUrls(nodeIds, format = 'svg', scale = 1) {
    const nodeIdsString = nodeIds.join(',')
    const endpoint = `/images/${this.config.FILE_ID}?ids=${nodeIdsString}&format=${format}&scale=${scale}`
    console.log(`🔗 Getting image URLs for ${nodeIds.length} logos...`)
    return this.makeRequest(endpoint)
  }

  findLogosInPage(document, components, pageName) {
    const page = document.children.find(child => child.name === pageName)
    if (!page) {
      throw new Error(`Page "${pageName}" not found. Available pages: ${document.children.map(p => p.name).join(', ')}`)
    }

    const logos = []

    function traverseNode(node, depth = 0) {
      // Only component type needs to be downloaded

      if (node.type === 'COMPONENT') {
        const componentData = components[node.id]
        // Skip nested logos to avoid duplicates (only take top-level logos)
        if (depth <= 2) {
          logos.push({
            id: node.id,
            name: node.name,
            type: node.type,
            // Description will contain the fill color of logo
            fillColor: componentData?.description || ''
          })
        }
      }

      // Recursively check children, but limit depth to avoid deep nesting
      if (node.children && depth < 3) {
        node.children.forEach(child => traverseNode(child, depth + 1))
      }
    }

    page.children.forEach(child => traverseNode(child, 0))
    return logos
  }

  async downloadFile(url, filepath, fillColor, symbolFilepath = null) {
    return new Promise((resolve, reject) => {
      let parsedUrl

      try {
        parsedUrl = new URL(url)
      } catch (error) {
        reject(new Error(`Invalid URL: ${url} - ${error.message}`))
      }
      const isSvg = filepath.toLowerCase().endsWith('.svg')

      if (isSvg) {
        // For SVG files, we need to modify the content before saving
        https
          .get(parsedUrl, async res => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              let svgData = ''

              // Collect the data
              res.on('data', chunk => {
                svgData += chunk
              })

              // Process and save when complete
              res.on('end', async () => {
                try {
                  // Process SVG for default logo (with background, stroke, scaling)
                  const processedSvg = this.processSvgForTheming(svgData, fillColor)
                  await fs.writeFile(filepath, processedSvg, 'utf8')

                  // Also generate symbol version if symbolFilepath is provided
                  if (symbolFilepath) {
                    const symbolSvg = this.processSvgForSymbol(svgData)
                    await fs.writeFile(symbolFilepath, symbolSvg, 'utf8')
                  }

                  resolve(true)
                } catch (error) {
                  reject(error)
                }
              })
            } else if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
              // Handle redirects
              this.downloadFile(res.headers.location, filepath, fillColor, symbolFilepath).then(resolve).catch(reject)
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`))
            }
          })
          .on('error', reject)
      } else {
        // For non-SVG files, use the original streaming approach
        https
          .get(parsedUrl, res => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              const fileStream = createWriteStream(filepath)
              res.pipe(fileStream)

              fileStream.on('finish', () => {
                fileStream.close()
                resolve(true)
              })

              fileStream.on('error', reject)
            } else if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
              // Handle redirects
              this.downloadFile(res.headers.location, filepath, fillColor).then(resolve).catch(reject)
            } else {
              reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`))
            }
          })
          .on('error', reject)
      }
    })
  }

  // The pipelines live in ./shared/svg-pipeline.mjs, shared with the
  // publish-ds-icon-logo skill so the two workflows cannot drift apart.
  processSvgForTheming(svgContent, fillColor) {
    try {
      return processLogo(svgContent, fillColor)
    } catch (error) {
      console.error('Error processing SVG with SVGO:', error)
      // Fallback to the original SVG content if SVGO processing fails
      return svgContent
    }
  }

  processSvgForSymbol(svgContent) {
    try {
      return processSymbol(svgContent)
    } catch (error) {
      console.error('Error processing SVG for symbol:', error)
      return svgContent
    }
  }

  /**
   * Generate an logo-name-map.ts file with all successfully downloaded logos
   * @param {Array} results - Download results from downloadAllLogos
   * @returns {Promise<void>}
   */
  async generateLogoNameMap(results) {
    try {
      // Filter for successful downloads
      const successfulDownloads = results
        .filter(r => r.status === 'fulfilled' && r.value.success)
        .map(r => r.value)
        .sort((a, b) => a.filename.localeCompare(b.filename))

      if (successfulDownloads.length === 0) {
        console.log('⚠️ No successful downloads, skipping logo map generation')
        return
      }

      const downloaded = successfulDownloads.map(download => download.filename)
      const logoMapFilePath = path.join(this.config.OUTPUT_DIR, '..', 'logo-name-map.ts')
      const symbolMapFilePath = path.join(this.config.OUTPUT_DIR, '..', 'symbol-name-map.ts')

      // --only: add to the committed maps instead of rebuilding them from this partial run. Each
      // list comes from its map, never a readdir, so on-disk orphans are not folded in.
      const filenamesFor = async (mapFilePath, kind) => {
        if (this.only.length === 0) return downloaded
        let existing
        try {
          existing = parseMapFilenames(await fs.readFile(mapFilePath, 'utf8'), kind)
        } catch {
          throw new Error(`--only needs the existing map at ${mapFilePath} to add to; run without --only first`)
        }
        return [...new Set([...existing, ...downloaded])]
      }

      // Template, sort and naming live in ./shared/name-map.mjs (shared with the skill)
      // Render and write logo map
      const logoMapContent = await renderMap(await filenamesFor(logoMapFilePath, 'logo'), 'logo')
      await fs.writeFile(logoMapFilePath, logoMapContent, 'utf8')
      console.log(`✅ Generated logo map at: ${logoMapFilePath}`)

      // Render and write symbol map
      const symbolMapContent = await renderMap(await filenamesFor(symbolMapFilePath, 'symbol'), 'symbol')
      await fs.writeFile(symbolMapFilePath, symbolMapContent, 'utf8')
      console.log(`✅ Generated symbol map at: ${symbolMapFilePath}`)
    } catch (error) {
      console.error('❌ Error generating logo map:', error.message)
      process.exitCode = 1
    }
  }

  /**
   * Delete `.svg` files in the logo and symbol directories that no longer have a
   * matching component on the Figma page. Without this, removing a component from
   * `brands-to-dev` drops its map entries (regenerated above) but leaves the files
   * behind forever — the same orphan problem addressed for icons in UUI-4077.
   *
   * @param {Array} logos every COMPONENT found on the page this run
   * @param {number} failed count of downloads that failed this run
   */
  async pruneOrphanedLogos(logos, failed) {
    // The live set is every component on the page, NOT just this run's successful
    // downloads — a transient download failure must never delete a valid asset.
    const expected = new Set(logos.map(logo => `${sanitizeFilename(logo.name)}.${this.config.FORMAT}`))

    // The logo and symbol directories are generated from the same page, so the
    // same expected set prunes both.
    const dirs = [
      { label: 'logo', dir: this.config.OUTPUT_DIR },
      { label: 'symbol', dir: this.config.SYMBOLS_OUTPUT_DIR }
    ]

    const orphans = []
    for (const { label, dir } of dirs) {
      let onDisk
      try {
        onDisk = await fs.readdir(dir)
      } catch {
        continue
      }
      for (const filename of onDisk) {
        if (filename.toLowerCase().endsWith(`.${this.config.FORMAT}`) && !expected.has(filename)) {
          orphans.push({ label, dir, filename })
        }
      }
    }

    if (orphans.length === 0) {
      console.log('🧹 No orphaned logos/symbols — both directories are 1:1 with the Figma page.')
      return
    }

    // Guard 1: a partial run means `logos` may not be the full catalogue, so we
    // can't distinguish a real orphan from a component that just failed to download.
    if (failed > 0) {
      console.warn(
        `⚠️  Skipping orphan prune: ${failed} download(s) failed this run, so the component ` +
          `list may be incomplete. ${orphans.length} candidate orphan(s) left in place.`
      )
      return
    }

    // Guard 2: refuse to auto-delete a large batch. A big gap usually means a
    // wrong/renamed page rather than genuine churn; bulk cleanup belongs in a
    // reviewed, standalone PR (see UUI-4077). Override with FORCE_PRUNE=1.
    if (orphans.length > MAX_AUTO_PRUNE && !process.env.FORCE_PRUNE) {
      console.warn(
        `⚠️  Refusing to auto-delete ${orphans.length} orphaned logo/symbol files (> ${MAX_AUTO_PRUNE}). ` +
          `This usually signals a wrong/renamed Figma page, not real churn.\n` +
          `  If it is a genuine bulk cleanup, review the list and re-run with FORCE_PRUNE=1:\n` +
          orphans.map(o => `    ${o.label}/${o.filename}`).join('\n')
      )
      return
    }

    for (const { label, dir, filename } of orphans) {
      await fs.unlink(path.join(dir, filename))
      console.log(`🗑️  Pruned orphaned ${label}: ${filename}`)
    }
    console.log(`🧹 Pruned ${orphans.length} orphaned logo/symbol file(s) with no component on the Figma page.`)
  }

  /**
   * --dry-run: say what a real run would add or prune, and write nothing. SVG bodies are not
   * downloaded, so it cannot tell whether an existing file's content would change.
   */
  async reportDryRun(logos, targets) {
    const { OUTPUT_DIR, SYMBOLS_OUTPUT_DIR, FORMAT } = this.config
    const ext = `.${FORMAT}`
    const list = async dir => (await fs.readdir(dir).catch(() => [])).filter(f => f.toLowerCase().endsWith(ext))
    const logosOnDisk = new Set(await list(OUTPUT_DIR))
    const symbolsOnDisk = new Set(await list(SYMBOLS_OUTPUT_DIR))
    const readMap = async (file, kind) =>
      new Set(parseMapFilenames(await fs.readFile(path.join(OUTPUT_DIR, '..', file), 'utf8').catch(() => ''), kind))
    const inLogoMap = await readMap('logo-name-map.ts', 'logo')
    const inSymbolMap = await readMap('symbol-name-map.ts', 'symbol')

    const names = targets.map(logo => `${sanitizeFilename(logo.name)}${ext}`)
    const added = names.filter(f => !logosOnDisk.has(f) || !symbolsOnDisk.has(f))
    const overwritten = names.filter(f => logosOnDisk.has(f) && symbolsOnDisk.has(f))
    const mapAdds = names.filter(f => !inLogoMap.has(f) || !inSymbolMap.has(f))

    console.log('\n🔎 Dry run: nothing will be written.')
    console.log(
      `  ${targets.length} of ${logos.length} component(s) would be downloaded (each writes a logo and a symbol)`
    )
    console.log(`  ${added.length} new file(s)${added.length ? ': ' + added.join(', ') : ''}`)
    console.log(`  ${overwritten.length} existing file(s) would be re-downloaded and overwritten`)
    console.log(`  ${mapAdds.length} map entr${mapAdds.length === 1 ? 'y' : 'ies'} would be added`)

    if (this.only.length > 0) {
      console.log('  Orphan prune and full map rebuild are skipped with --only.')
      return
    }

    const expected = new Set(logos.map(logo => `${sanitizeFilename(logo.name)}${ext}`))
    const orphans = [
      ...[...logosOnDisk].filter(f => !expected.has(f)).map(f => `logo/${f}`),
      ...[...symbolsOnDisk].filter(f => !expected.has(f)).map(f => `symbol/${f}`)
    ]
    const droppedFromMap = [...inLogoMap].filter(f => !expected.has(f))
    const refused = orphans.length > MAX_AUTO_PRUNE && !process.env.FORCE_PRUNE
    console.log(`  ${droppedFromMap.length} map entr${droppedFromMap.length === 1 ? 'y' : 'ies'} would be dropped`)
    console.log(
      `  ${orphans.length} orphaned logo/symbol file(s) would be ${refused ? `left in place (more than ${MAX_AUTO_PRUNE}; set FORCE_PRUNE=1 to delete)` : 'pruned'}` +
        (orphans.length ? `: ${orphans.join(', ')}` : '')
    )
  }

  async ensureDirectoryExists(dir) {
    try {
      await fs.access(dir)
    } catch {
      await fs.mkdir(dir, { recursive: true })
      console.log(`📁 Created directory: ${dir}`)
    }
  }

  async downloadWithConcurrencyLimit(downloadTasks, limit) {
    const results = []

    for (let i = 0; i < downloadTasks.length; i += limit) {
      const batch = downloadTasks.slice(i, i + limit)
      const batchResults = await Promise.allSettled(batch.map(task => task()))
      results.push(...batchResults)

      if (i + limit < downloadTasks.length) {
        console.log(
          `⏳ Completed batch ${Math.floor(i / limit) + 1}/${Math.ceil(downloadTasks.length / limit)}, waiting 1s...`
        )
        await new Promise(resolve => setTimeout(resolve, 1000)) // Rate limiting
      }
    }

    return results
  }

  async downloadAllLogos() {
    try {
      // Validate configuration
      if (!this.config.FIGMA_TOKEN) {
        throw new Error('Please set your FIGMA_TOKEN in the configuration or environment variables')
      }

      if (!this.config.FILE_ID) {
        throw new Error('Please set your FIGMA_FILE_ID in the configuration or environment variables')
      }

      // Get file structure
      const fileData = await this.getFileStructure()

      // console.log('fileData', JSON.stringify(fileData.components, null, 2))
      // console.log('fileData', Object.keys(fileData))

      // Find logos
      console.log(`🔍 Looking for logos in page "${this.config.PAGE_NAME}"...`)
      const logos = this.findLogosInPage(fileData.document, fileData.components, this.config.PAGE_NAME)
      console.log(`✅ Found ${logos.length} logos`)

      if (logos.length === 0) {
        process.exitCode = 1
        console.log('❌ No logos found. Check your page name and logo structure.')
        return false
      }

      // --only: narrow to the named components
      let targets = logos
      if (this.only.length > 0) {
        const { selected, missing } = selectByName(logos, this.only)
        if (missing.length > 0) {
          throw new Error(`--only: no component named ${missing.join(', ')} on page "${this.config.PAGE_NAME}"`)
        }
        targets = selected
        console.log(`🎯 --only: ${targets.length} of ${logos.length} logos`)
      }

      if (this.dryRun) {
        await this.reportDryRun(logos, targets)
        return true
      }

      // Ensure output directories exist
      await this.ensureDirectoryExists(this.config.OUTPUT_DIR)
      await this.ensureDirectoryExists(this.config.SYMBOLS_OUTPUT_DIR)

      // Get image URLs
      const nodeIds = targets.map(logo => logo.id)
      const imageData = await this.getImageUrls(nodeIds, this.config.FORMAT, this.config.SCALE)

      if (imageData.err) {
        throw new Error(`Error getting image URLs: ${imageData.err}`)
      }

      // Prepare download tasks
      const downloadTasks = targets.map((logo, index) => {
        return async () => {
          const imageUrl = imageData.images[logo.id]
          if (!imageUrl) {
            console.warn(`⚠️  No URL found for logo: ${logo.name}`)
            return { success: false, logo: logo.name, error: 'No URL' }
          }

          const filename = `${sanitizeFilename(logo.name)}.${this.config.FORMAT}`
          const filepath = path.join(this.config.OUTPUT_DIR, filename)
          const symbolFilepath = path.join(this.config.SYMBOLS_OUTPUT_DIR, filename)

          try {
            await this.downloadFile(imageUrl, filepath, logo.fillColor, symbolFilepath)
            console.log(`✅ Downloaded ${index + 1}/${targets.length}: ${filename} (+ symbol)`)
            return { success: true, logo: logo.name, filename }
          } catch (error) {
            console.error(`❌ Failed to download ${logo.name}: ${error.message}`)
            return { success: false, logo: logo.name, error: error.message }
          }
        }
      })

      // Download with concurrency limit
      console.log(`📥 Starting downloads (${this.config.CONCURRENT_DOWNLOADS} concurrent)...`)
      const results = await this.downloadWithConcurrencyLimit(downloadTasks, this.config.CONCURRENT_DOWNLOADS)

      // Summary
      const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length
      const failed = results.length - successful

      console.log(`\n🎉 Download complete!`)

      if (failed > 0) process.exitCode = 1

      // Display results in table format
      console.table({
        'Logo Status': {
          'Successfully Downloaded': `${successful} logos`,
          'Failed Downloads': failed > 0 ? `${failed} logos` : 0,
          'Output Directory': path.resolve(this.config.OUTPUT_DIR)
        }
      })

      // Generate logo-name-map.ts file
      await this.generateLogoNameMap(results)

      // Delete any on-disk SVGs no longer backed by a Figma component. Never on a partial
      // (--only) run: it only knows about the components it was asked for.
      if (this.only.length > 0) {
        console.log('⏭️  --only: skipping the orphan prune')
      } else {
        await this.pruneOrphanedLogos(logos, failed)
      }

      return true
    } catch (error) {
      console.error('💥 Error downloading logos:', error.message)
      // Exit non-zero so callers (CI, `pnpm update:*`, assist) can tell this failed
      process.exitCode = 1
    }
  }
}

/**
 * Download logos from Figma
 * @param {Object} customConfig - Optional custom configuration that overrides default config
 * @returns {Promise<boolean>} - Returns true if successful
 */
async function downloadLogos() {
  let options
  try {
    options = parseCliArgs()
  } catch (error) {
    console.error(`❌ ${error.message}`)
    process.exitCode = 1
    return false
  }

  try {
    const downloader = new FigmaLogoDownloader(DEFAULT_CONFIG, options)
    return await downloader.downloadAllLogos()
  } catch (error) {
    console.error('❌ Error:', error.message)
    throw error
  }
}

// Execute logos download
await downloadLogos()

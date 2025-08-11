import { RagService } from '#services/rag_service'
import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import { PlaywrightWebBaseLoader } from '@langchain/community/document_loaders/web/playwright'
import ora from 'ora'
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters'
import { Document } from '@langchain/core/documents'

export default class VectorStore extends BaseCommand {
  static commandName = 'vector:store'
  static description = ''

  static options: CommandOptions = {}

  async run() {
    const urls = [
      'https://www.nusa.net.id/kb/layanan-hosting-dan-mail-hosting-dari-nusanet/',
      'https://www.nusa.net.id/kb/sudah-pakai-nusanet-ini-cara-biar-pengalaman-internet-anda-makin-maksimal/',
      'https://www.nusa.net.id/kb/internet-broadband-home-solusi-internet-cepat-dan-stabil-untuk-rumah-anda/',
      'https://www.nusa.net.id/kb/tidak-ada-gangguan-massal-pada-layanan-anda/',
      'https://www.nusa.net.id/kb/cara-memeriksa-lampu-indikator-perangkat-anda/',
      'https://www.nusa.net.id/kb/78-masalah-akses-internet-wifi-nusanet-disebabkan-oleh-kendala-di-local-area-connection/',
      'https://www.nusa.net.id/kb/mengenal-fast-roaming-seamless-roaming-pada-deco-system/',
      'https://www.nusa.net.id/kb/pengaturan-yang-disarankan-untuk-router-wi-fi-dan-akses-point/',
      'https://www.nusa.net.id/kb/setting-nat-forwarding-pada-router-mikrotik-pelanggan-ip-private/',
      'https://www.nusa.net.id/kb/panduan-allow-vlan-di-switch-hp/',
      'https://www.nusa.net.id/kb/cara-mengecek-perangkat-yang-terhubung-ke-router/',
      'https://www.nusa.net.id/kb/cara-cek-kecepatan-internet-anda/',
      'https://www.nusa.net.id/kb/perubahan-domain-dan-tambahan-akun-bagaimana-pengaruhnya-terhadap-perhitungan-mrr-target/',
      'https://www.nusa.net.id/kb/ingin-tahu-tagihan-anda-cukup-ketik-agent-billing-di-whatsapp/',
      'https://www.nusa.net.id/kb/cek-tagihan/',
      'https://www.nusa.net.id/kb/pengiriman-bukti-potong-pph23-atas-jasa/',
      'https://www.nusa.net.id/kb/informasi-lengkap-seputar-nusawork-aplikasi-hr-berbasis-cloud/',
      'https://www.nusa.net.id/kb/fitur-nusawork-keren-banget/',
      'https://www.nusa.net.id/kb/fitur-payroll-nusawork-cepat-tepat-dan-otomatis/',
      'https://www.nusa.net.id/kb/nusawork-solusi-digital-administrasi-hr-yang-praktis-dan-terjangkau/',
      'https://www.nusa.net.id/kb/promo-nusawork-tambahan-1-bulan-gratis-untuk-akun-baru/',
      'https://www.nusa.net.id/kb/google-workspace-dari-nusanet-solusi-kolaborasi-digital-bisnis-anda/',
      'https://www.nusa.net.id/kb/nusa-id-cloud-solusi-cloud-server-fleksibel-dan-aman/',
      'https://www.nusa.net.id/kb/kenapa-harus-pilih-nusanet-dibanding-kompetitor/',
      'https://www.nusa.net.id/kb/apakah-ada-biaya-tersembunyi/',
      'https://www.nusa.net.id/kb/kalau-cuma-butuh-buat-streaming-nggak-bisa-lebih-murah/',
      'https://www.nusa.net.id/kb/kenapa-tracking-perjalanan-saya-jadi-lurus-padahal-gps-saya-aktif/',
      'https://www.nusa.net.id/kb/bagaimana-keluar-dari-company-yang-sekarang-dan-bergabung-dengan-company-lain/',
      'https://www.nusa.net.id/kb/bagaimana-cara-mengeluarkan-user-dari-company/',
      'https://www.nusa.net.id/kb/apa-maksud-status-trackable-untrackable-track-off-sign-out/',
      'https://www.nusa.net.id/kb/petunjuk-instalasi-nusanet-mynusa/',
      'https://www.nusa.net.id/kb/optimalkan-kinerja-vps-anda-dengan-bandwidth-yang-sesuai/',
      'https://www.nusa.net.id/kb/paket-digitalocean-droplets-harga-terbaik-dari-nusanet/',
      'https://www.nusa.net.id/kb/faq-layanan-broadband-business/',
      'https://www.nusa.net.id/kb/faq-layanan-internet-dedicated-business/',
      'https://www.nusa.net.id/kb/layanan-colocation-nusanet-aman-lengkap-dan-fleksibel/',
      'https://www.nusa.net.id/kb/layanan-dedicated-server-bare-metal-dari-nusanet/',
      'https://www.nusa.net.id/kb/zoho-mail-layanan-email-berbasis-cloud-untuk-bisnis-anda/',
    ]

    const spinner = ora(`Loading ${urls.length} pages...`).start()

    try {
      const allDocs: Document[] = []

      for (const url of urls) {
        spinner.text = `Loading document from: ${url}`

        // Load halaman
        const loader = new PlaywrightWebBaseLoader(url, {
          launchOptions: { headless: true },
          evaluate: async (page) => {
            return await page.evaluate(() => {
              const main = document.querySelector('article')
              return main ? main.innerHTML.trim() : ''
            })
          },
        })

        const docs = await loader.load()

        // Preprocessing: split berdasarkan <hr>
        for (const doc of docs) {
          const parts = doc.pageContent.split(/<hr\s*\/?>/i)
          for (const part of parts) {
            const cleanText = part
              .replace(/<[^>]+>/g, ' ') // hapus tag HTML
              .replace(/\s+/g, ' ')
              .trim()

            if (cleanText) {
              allDocs.push(
                new Document({
                  pageContent: cleanText,
                  metadata: { ...doc.metadata, source: url },
                })
              )
            }
          }
        }
      }

      // Store ke vector store
      spinner.text = 'Processing and storing chunks to PGVector...'
      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200,
      })

      const chunks = await splitter.splitDocuments(allDocs)
      const ragService = new RagService()
      const totalChunks = await ragService.storeVector(chunks)

      spinner.succeed(`Stored ${totalChunks} chunks successfully from ${urls.length} pages!`)
      process.exit()
    } catch (error) {
      spinner.fail(`Error: ${error.message}`)
      process.exit()
    }
  }
}

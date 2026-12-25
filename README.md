# UPI Bill Pay Tool 💳

This tool now lives at [nologs.in/upi](https://nologs.in/upi/). The old address, upiccbillpay.nologs.in, redirects there (see `netlify.toml`). The code here is no longer updated.

A premium, privacy-focused web application to help users generate UPI IDs for credit card bill payments.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 🚀 Features

- **Secure ID Generation**: Generate UPI IDs for SBI Card, IDFC FIRST Bank, American Express, Axis Bank, ICICI Bank and AU Small Finance Bank. HDFC and Yes Bank are not listed because we could not find an official UPI ID format for them.
- **Privacy First**: The UPI ID is made in your browser. The site does not store or send your card or mobile digits.
- **Bank Directory**: Searchable list of supported banks, their formats and a link to each bank's page.
- **Responsive Design**: Built with a "dark mode first" premium aesthetic using Tailwind CSS v4.

## 🛠️ Tech Stack

- **Framework**: [Next.js 14+](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Language**: TypeScript
- **Deployment**: Static Export (Ready for GitHub Pages / Vercel)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/upi-bill-pay.git
   cd upi-bill-pay
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Run tests**
   ```bash
   npm test
   ```

## 🚢 Deployment

### GitHub Pages
This project is configured for static export (`output: 'export'` in `next.config.ts`).

1. Go to **Settings > Pages** in your GitHub repository.
2. Select **GitHub Actions** as the source.
3. Push your code, and the included workflow (if setup) or manual build will deploy to the `gh-pages` branch.

### Vercel / Netlify
Connect your repository to Vercel or Netlify. The settings are auto-detected.

## 🛡️ Disclaimer

This tool is for **informational purposes only**. 
- Always verify the generated UPI ID with your bank's official app or documentation.
- We are not affiliated with NPCI or any specific bank.
- Transfers are at your own risk.

## 📄 License

MIT License - feel free to use this code for personal or commercial projects.

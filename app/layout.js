import './globals.css'

export const metadata = {
  title: 'Krishi Katte – Direct from Farm to You',
  description: 'Order fresh, local produce directly from nearby farmers. Real images, fair prices, bi-weekly delivery within your 3km neighbourhood.',
  keywords: 'farm fresh, local produce, direct from farmer, organic vegetables, seasonal hamper',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>{children}</body>
    </html>
  )
}

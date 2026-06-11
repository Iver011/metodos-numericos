import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/Navbar"
import PageTransition from "@/components/PageTransition"
import { FaGithub } from "react-icons/fa6"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Métodos Numéricos — Proyecto Interactivo",
  description: "Aplicación interactiva de métodos numéricos para modelar problemas de abastecimiento, transporte, precios, reservas y dinámica social.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col  text-zinc-900 font-sans selection:bg-blue-200 selection:text-blue-900">
        <Navbar />
        <main className="flex-1 w-full mx-auto px-10 py-6 bg-slate-100">
          <PageTransition>{children}</PageTransition>
        </main>
        <footer className="text-center text-xs text-zinc-400 py-10 border-t border-zinc-200
        grid grid-cols-2
         bg-slate-900">
          <div className="flex flex-col items-center gap-2 justify-center">
           <h1 className="text-sm font-bold">Proyecto de Métodos Numéricos Informatica - UMSA</h1>
           <div className="flex items-center gap-2 text-sm"><FaGithub />https://github.com/Iver011/modelo_ml</div> 
    
          </div>
          <div className="flex flex-col items-center gap-2 justify-center text-left text-sm">
            <h1 className="text-sm font-bold">Estudiantes:</h1>
            <p>Iver Pedro Mamani Cordero</p>
            <p>Carlos Callizaya Rosas</p>
          </div>
        </footer>
      </body>
    </html>
  )
}

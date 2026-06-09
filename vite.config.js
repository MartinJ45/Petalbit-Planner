import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import electron from 'vite-plugin-electron'

export default defineConfig({
    server: {
        open: false
    },
    plugins: [
        react(),
        electron([
            {
                entry: "electron/main.js",
            },
            {
                entry: "electron/preload.js",
            },
            {
                entry: "electron/notifications.js",
            }
        ])
    ]
})
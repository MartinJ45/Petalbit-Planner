import {useState, useCallback, useMemo} from "react"

import test from "../assets/frame.png"

const ASSETS = {
    a: {
        test: test
    }
}

const STORAGE_KEY = "plannerTheme"

function getStoredTheme() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored === "a" || stored === "b") return stored
    } catch {
        //
    }
    return "a"
}

export default function useTheme() {
    const [theme, setTheme] = useState(getStoredTheme)

    const toggleTheme = useCallback(() => {
        setTheme((prev) => {
            const next = prev === "a" ? "b" : "a"
            try {
                localStorage.setItem(STORAGE_KEY, next)
            } catch {
                //
            }
            window.planner.setTheme(next)
            return next
        })
    }, [])

    const assets = useMemo(() => ASSETS[theme], [theme])

    return {theme, toggleTheme, assets}
}
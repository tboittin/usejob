import { useContext } from "react"
import { JobContext } from "../context/JobContext"

export const useJob = () => {
    const context = useContext(JobContext)
    if (!context) throw new Error("useJob must be used within a JobProvider")
    return context
}
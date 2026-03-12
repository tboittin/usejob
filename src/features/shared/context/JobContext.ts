import React, { createContext, useEffect, useState } from "react";
import type { DocumentType, FilterOptions, GeneratedDocument, JobOffer, JobOfferWithScore } from "../types/job.types";

interface JobContextType {
    jobs: JobOfferWithScore[];
    filteredJobs: JobOfferWithScore[];
    loading: boolean;
    error: string | null;
    filters: FilterOptions;
    setFilters: (filters: FilterOptions) => void;
    generateDocument: (type: DocumentType, job: JobOffer) => Promise<GeneratedDocument>;
}

export const JobContext = createContext<JobContextType | undefined>(undefined);

const initialJobContextValue: JobContextType = {
    jobs: [],
    filteredJobs: [],
    loading: false,
    error: null,
    filters: {
        skills: [],
        location: undefined,
        remoteOnly: undefined
    },
    setFilters: () => { },
    generateDocument: async (type, job) => {
        throw new Error(`Function 'generateDocument' not implemented`);
    }
};

export const JobProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [jobs, setJobs] = useState<JobOfferWithScore[]>([]);
    const [filteredJobs, setFilteredJobs] = useState<JobOfferWithScore[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState<FilterOptions>({
        skills: [],
        location: undefined,
        remoteOnly: undefined
    });

    useEffect(() => {
        // Fetch jobs from API and update state
    }, []);

    const generateDocument = async (type: DocumentType, job: JobOffer): Promise<GeneratedDocument> => {
        try {
            // Generate document using API and return resultdocument format
            const generatedDocument: GeneratedDocument = {
                type:'cheat-sheet',
                content: '',
                format: 'markdown',
                // Replace with actual document content and format
            }
            return generatedDocument 
        } catch (error) {
            throw new Error(`Failed to generate ${type}: ${error}`);
        }
    };

    const contextValue: JobContextType = {
        jobs,
        filteredJobs,
        loading,
        error,
        filters,
        setFilters,
        generateDocument
    };

    return (
        <JobContext.Provider value= { contextValue } >
        { children }
        </JobContext.Provider>
    );
};

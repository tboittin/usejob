export type Platforms = 'linkedin' | 'indeed' | 'other'

export interface JobOffer {
    id: string;
    title: string;
    company: string;
    location: string;
    decription: string;
    url: string;
    source: Platforms;
    skills: string[];
    postedAt: Date;
}

export interface JobOfferWithScore extends JobOffer {
    relevanceScore: number;
}

export interface FilterOptions {
    skills: string[];
    location?: string;
    remoteOnly?: boolean;
}

export type DocumentType = 'cheat-sheet' | 'cv' | 'cover-letter';

export interface GeneratedDocument {
    type: DocumentType;
    content: string;
    format: 'pdf' | 'markdown';
}
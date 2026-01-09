import { ID } from "./common";

export enum Category {
    book = 0,
    newspaper = 1,
    cd = 2,
    dvd = 3
};

export const categories = ["Book", "Newspaper", "CD", "DVD"]

export type Dimension = {
    height?: number; // mm
    width?: number; // mm
    length?: number; // mm
}

export type CoreDetails = {
    barcode?: string;
    title: string;
    originalValue: number; // VND
    currentPrice: number; // VND
}

export type ProductStatus = "deactivated" | "available";

export type Image = {
    url: string;
    id: string;
}

export type ProductResponse = {
    _id: ID;
    category: Category;
    description?: string;
    dimension?: Dimension;
    weight: number; // g
    coreDetails: CoreDetails;
    quantity: number;
    status: ProductStatus;
    owner: string;
    image: Image;
}

export enum Cover {
    paperback = "paperback",
    hardcover = "hardcover",
};

export type BookAdditional = {
    numberOfPages?: number;
    language?: string;
    genre?: string;
}

export type BookResponse = ProductResponse & {
    authors: string[];
    coverType: Cover;
    publisher: string;
    publicationDate: Date;
    additional?: BookAdditional;
}

export type NewspaperAdditional = {
    issueNumber?: string;
    publicationFrequency?: string;
    issn?: string;
    language?: string;
    sections?: string;
}

export type NewspaperResponse = ProductResponse & {
    editorInChief: string;
    publisher: string;
    publicationDate: Date;
    additional?: NewspaperAdditional;
}

export type CDTrack = {
    title: string;
    length: number;
}

export type CDAdditional = {
    releaseDate?: Date;
}

export type CDResponse = ProductResponse & {
    artists: string[];
    recordLabels: string[];
    tracksList: CDTrack[];
    genre: string;
    additional?: CDAdditional;
}

export enum DiscType {
    bluray = 'bluray',
    hddvd = 'hddvd'
};

export type DVDAdditional = {
    releaseDate?: Date;
    genre?: string;
}

export type DVDResponse = ProductResponse & {
    discType: DiscType;
    director: string;
    runtime: number;
    studio: string;
    language: string;
    subtitles: string[];
    additional?: DVDAdditional;
}

export type History = {
    action: "addition" | "editing" | "deletion",
    date: Date,
    productIds: string[],
    description?: string,
}

export type ManagerResponse = {
    email: string;
    deleted: number;
    date: Date;
    history: History[]
}

export type ProductRequest = {
    description?: string;
    dimension?: Dimension;
    weight: number; // g
    coreDetails: CoreDetails;
    status: ProductStatus;
    quantity: Number;
}

export type BookRequest = ProductRequest & {
    authors: string[];
    coverType: Cover;
    publisher: string;
    publicationDate: Date;
    additional?: BookAdditional;
}

export type NewspaperRequest = ProductRequest & {
    editorInChief: string;
    publisher: string;
    publicationDate: Date;
    additional?: NewspaperAdditional;
}

export type CDRequest = ProductRequest & {
    artists: string[];
    recordLabels: string[];
    tracksList: CDTrack[];
    genre: string;
    additional?: CDAdditional;
}

export type DVDRequest = ProductRequest & {
    discType: DiscType;
    director: string;
    runtime: number;
    studio: string;
    language: string;
    subtitles: string[];
    additional?: DVDAdditional;
}

export type SetStatusRequest = {
    status: ProductStatus;
}

export type ManagerAddStockRequest = {
    quantity: number;
}

export type DeleteProductsRequest = {
    ids: string[];
}

export const priceRange: { label: string; min: number; max: number }[] = [
    { label: 'All', min: 0, max: 1_000_000_000_000 },
    { label: '< 100k', min: 0, max: 100_000 },
    { label: '100k - 200k', min: 100_000, max: 200_000 },
    { label: '200k - 500k', min: 200_000, max: 500_000 },
    { label: '500k - 1tr', min: 500_000, max: 1_000_000 },
    { label: '> 1tr', min: 1_000_000, max: 1_000_000_000_000 }
]
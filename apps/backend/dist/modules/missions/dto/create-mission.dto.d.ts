export declare class CreateMissionDto {
    title: string;
    description: string;
    category?: string;
    budget: number;
    duration: number;
    latitude: number;
    longitude: number;
    radius: number;
    maxExecutors: number;
    imageUrl?: string;
    tags?: string[];
    requirements?: string;
}

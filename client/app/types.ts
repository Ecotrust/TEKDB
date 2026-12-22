const Category = {
    Place: "Place",
    Resource: "Resource",
    Source: "Source",
    Activity: "Activity",
    Media: "Media"
} as const;

const FilterCategories = {
    places: "places",
    resources: "resources",
    sources: "sources",
    activities: "activities",
    media: "media"
} as const;

export const CATEGORIES = Object.values(FilterCategories);

export type FilterCategories = typeof FilterCategories[keyof typeof FilterCategories];

export type Category = typeof Category[keyof typeof Category];

const ResultType = {
    Places: "places",
    Resources: "resources",
    Citations: "citations",
    ResourcesActivityEvents: "Resourcesactivityevents",
    Media: "media",
} as const;


export const ModelTypeToName = {
    places: "Place",
    resources: "Resource",
    Resourcesactivityevents: "Activity",
    media: "Media",
    placesresourceevents: "Place-Resource Event",
    citations: "Bibliographic Source",
    resourceactivitymediaevents: "Resource-Activity-Media Event",
    resourcesactivityevents: "Activity",
    people: "People"
} as const;
    
export const ModelType = Object.keys(ModelTypeToName) as (keyof typeof ModelTypeToName)[];

export type ModelType = typeof ModelType[number];


export type ModelTypeName = typeof ModelTypeToName[keyof typeof ModelTypeToName];

export const CategoryToFilterCategoryMap = {
    Place: FilterCategories.places,
    Resource: FilterCategories.resources,
    Source: FilterCategories.sources,
    Activity: FilterCategories.activities,
    Media: FilterCategories.media
} as const; 

export type ResultType = typeof ResultType[keyof typeof ResultType];

export type Result = {
    category_name: Category;
    description: string;
    headline: string;
    id: number;
    image: string;
    link: string;
    name: string;
    rank: number;
    similarity: number;
    type: ResultType;
}

export type RecordDetailsResponse = {
  id: string;
  model: ModelType;
  record: {
    enteredbydate: string;
    enteredbyname: string;
    image: string;
    map: string;
    media: boolean | { file: string; type: string };
    modifiedbydate: string;
    modifiedbyname: string;
    name: string;
    restricted: boolean;
    data: {
      key: string;
      value: string;
      link?: string;
    }[];
    relationships: {
      key: ModelTypeName;
      value: {
        enteredbydate: string;
        enteredbyname: string;
        modifiedbydate: string;
        modifiedbyname: string;
        name: string;
        image: string;
        issimplerelationship: boolean;
        map: string;
        subtitle: string | null;
        link?: string;
        file?: {
          type: string;
          file: string;
        }
        data?: {
          description: string;
          pages?: string;
        };
      }[];
    }[]
  };
  map?: {
    default_lat: number;
    default_lon: number;
    default_zoom: number;
    extent: [number, number, number, number];
    max_zoom: number;
    min_zoom: number;
  } 
};
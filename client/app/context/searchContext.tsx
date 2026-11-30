import React, {
  createContext,
  useCallback,
  use,
  useState,
  useEffect,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import { useLocation, useSearchParams } from "react-router";
import type { FilterCategories, Result } from "../types";
import { useNavigate } from "react-router";
import { submitSearchAction } from "./action";
import { CATEGORIES } from "../types";

type useSearch = {
  categories: FilterCategories[];
  results: Result[];
  query: string;
  searchedQuery: string;
  handleCategoryTypeChange: (type: FilterCategories) => void;
  handleSearch: () => Promise<void>;
  handleQueryChange: (query: string) => void;
  handleCategoryAndSearch: (type: FilterCategories) => void;
};

const SearchContext = createContext<useSearch | null>(null);

interface SearchProviderProps {
  children: ReactNode;
}

const CATEGORIES_PARAM = "categories";
const FILTER_PARAM = "filter";

// A missing param means "all categories"; an empty param means none are selected.
const parseCategories = (param: string | null): FilterCategories[] => {
  if (param === null) return CATEGORIES;
  return param
    .split(",")
    .filter((c): c is FilterCategories =>
      CATEGORIES.includes(c as FilterCategories),
    );
};

// the API treats no categories as "all", so skip the request when none are selected
const fetchResults = async (
  categories: FilterCategories[],
  query: string,
): Promise<Result[]> => {
  if (!categories.length) return [];
  const { results } = await submitSearchAction({ categories, query });
  return results;
};

export const SearchProvider: React.FC<SearchProviderProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoriesParam = searchParams.get(CATEGORIES_PARAM);
  const categories = useMemo(
    () => parseCategories(categoriesParam),
    [categoriesParam],
  );
  const [results, setResults] = useState<Result[]>([]);
  const [query, setQuery] = useState<string>(
    () => searchParams.get(FILTER_PARAM) ?? "",
  );
  const searchedQuery = searchParams.get(FILTER_PARAM) ?? ""; // the executed searched query

  const handleCategoryTypeChange = useCallback(
    (type: FilterCategories) => {
      const newCategories = categories.includes(type)
        ? categories.filter((category) => category !== type)
        : [...categories, type];
      setSearchParams((searchParams) => {
        searchParams.set(CATEGORIES_PARAM, newCategories.join(","));
        return searchParams;
      });
    },
    [categories, setSearchParams],
  );

  const handleQueryChange = useCallback((query: string) => {
    setQuery(query);
  }, []);

  const handleSearch = useCallback(
    async (categoriesToSearch: FilterCategories[] = categories) => {
      try {
        const results = await fetchResults(categoriesToSearch, query);
        setResults(results);
        const params = new URLSearchParams(location.search);
        params.set(CATEGORIES_PARAM, categoriesToSearch.join(","));
        params.set(FILTER_PARAM, query);
        if (location.pathname !== "/search") {
          await navigate({ pathname: "/search", search: `?${params}` });
        } else {
          setSearchParams(params);
        }
      } catch (error) {
        console.error("Search failed", error);
      }
    },
    [categories, query, location, navigate, setSearchParams],
  );

  const handleCategoryAndSearch = useCallback(
    (category: FilterCategories) => {
      const newCategories = categories.includes(category)
        ? categories.filter((c) => c !== category)
        : [...categories, category];
      handleSearch(newCategories);
      handleCategoryTypeChange(category);
    },
    [categories, handleSearch, handleCategoryTypeChange],
  );

  // if the categories param is missing, select all categories in the URL
  useEffect(() => {
    if (categoriesParam === null) {
      setSearchParams(
        (searchParams) => {
          searchParams.set(CATEGORIES_PARAM, CATEGORIES.join(","));
          return searchParams;
        },
        { replace: true },
      );
    }
  }, [categoriesParam, setSearchParams]);

  const value = {
    categories,
    results,
    query,
    searchedQuery,
    handleCategoryAndSearch,
    handleSearch,
    handleQueryChange,
    handleCategoryTypeChange,
  };
  return <SearchContext value={value}>{children}</SearchContext>;
};

export const useSearch = () => {
  const context = use(SearchContext);
  if (!context) {
    throw new Error("useSearch must be used within a SearchProvider");
  }
  return context;
};

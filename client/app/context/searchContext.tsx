import React, {
  createContext,
  useCallback,
  use,
  useState,
  useEffect,
  useMemo,
  useRef,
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
  handleCategoryAndSearch: (type: FilterCategories) => Promise<void>;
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

const searchKey = (categories: FilterCategories[], query: string) =>
  `${categories.join(",")}|${query}`;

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

  const searchedQuery = searchParams.get(FILTER_PARAM) ?? ""; // the executed searched query
  const [query, setQuery] = useState<string>(searchedQuery); // search query input by the user
  // keep the input in sync when the URL filter changes (e.g. back/forward)
  const [prevSearchedQuery, setPrevSearchedQuery] = useState(searchedQuery);

  // key of the search whose state is reflected in the URL; lets the URL sync
  // effect tell our own URL updates apart from back/forward navigation
  const committedSearchKey = useRef<string | null>(null);
  const latestRequestId = useRef(0);

  if (searchedQuery !== prevSearchedQuery) {
    setPrevSearchedQuery(searchedQuery);
    setQuery(searchedQuery);
  }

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

  // resolves to null if a newer search started while this one was in flight
  const fetchLatestResults = useCallback(
    async (categories: FilterCategories[], query: string) => {
      const requestId = ++latestRequestId.current;
      const results = await fetchResults(categories, query);
      return requestId === latestRequestId.current ? results : null;
    },
    [],
  );

  const commitSearchUrlParams = useCallback(
    (categories: FilterCategories[], query: string) => {
      committedSearchKey.current = searchKey(categories, query);
      const params = new URLSearchParams(location.search);
      params.set(CATEGORIES_PARAM, categories.join(","));
      params.set(FILTER_PARAM, query);
      if (location.pathname !== "/search") {
        navigate({ pathname: "/search", search: `?${params}` });
      } else if (params.toString() !== searchParams.toString()) {
        setSearchParams(params);
      }
    },
    [location, navigate, searchParams, setSearchParams],
  );

  const handleSearch = useCallback(async () => {
    try {
      const results = await fetchLatestResults(categories, query);
      if (!results) return;
      setResults(results);
      commitSearchUrlParams(categories, query);
    } catch (error) {
      console.error("Search failed", error);
    }
  }, [categories, query, fetchLatestResults, commitSearchUrlParams]);

  const handleCategoryAndSearch = useCallback(
    async (category: FilterCategories) => {
      const newCategories = categories.includes(category)
        ? categories.filter((c) => c !== category)
        : [...categories, category];
      // commit first so the checkbox updates immediately
      commitSearchUrlParams(newCategories, query);
      try {
        const results = await fetchLatestResults(newCategories, query);
        if (results) setResults(results);
      } catch (error) {
        console.error("Search failed", error);
      }
    },
    [categories, query, fetchLatestResults, commitSearchUrlParams],
  );

  // on /search, sync results with URL changes we didn't make
  // ourselves (initial load, refresh, back/forward) without pushing history
  useEffect(() => {
    if (location.pathname !== "/search" || categoriesParam === null) return;
    const key = searchKey(categories, searchedQuery);
    if (key === committedSearchKey.current) return;
    committedSearchKey.current = key;
    fetchLatestResults(categories, searchedQuery)
      .then((results) => {
        if (results) setResults(results);
      })
      .catch((error) => console.error("Search failed", error));
  }, [
    location.pathname,
    categoriesParam,
    categories,
    searchedQuery,
    fetchLatestResults,
  ]);

  // if the categories param is missing, select all categories in the URL.
  // Only on the pages that use categories: rewriting other routes' URLs
  // (e.g. a record page) would drop their navigation state.
  useEffect(() => {
    if (location.pathname !== "/search" && location.pathname !== "/explore") {
      return;
    }
    if (categoriesParam === null) {
      setSearchParams(
        (searchParams) => {
          searchParams.set(CATEGORIES_PARAM, CATEGORIES.join(","));
          return searchParams;
        },
        { replace: true },
      );
    }
  }, [location.pathname, categoriesParam, setSearchParams]);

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

import { useEffect } from "react";
import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation, useNavigate } from "react-router";
import type { Location } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SearchProvider, useSearch } from "../app/context/searchContext";
import { submitSearchAction } from "../app/context/action";
import { CATEGORIES } from "../app/types";
import type { Result } from "../app/types";

vi.mock("../app/context/action", () => ({
  submitSearchAction: vi.fn(),
}));

const mockedSubmitSearch = vi.mocked(submitSearchAction);

const sampleResults = [
  {
    id: 1,
    category_name: "Place",
    headline: "Salmon River",
    description: "A river",
    image: "",
    link: "/places/1",
  },
] as unknown as Result[];

let currentLocation: Location;

const LocationSpy = () => {
  const location = useLocation();
  useEffect(() => {
    currentLocation = location;
  }, [location]);
  return null;
};

const renderSearch = (initialEntry = "/search") => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initialEntry]}>
      <SearchProvider>{children}</SearchProvider>
      <LocationSpy />
    </MemoryRouter>
  );
  return renderHook(() => useSearch(), { wrapper });
};

const renderSearchWithNavigate = (initialEntry: string) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initialEntry]}>
      <SearchProvider>{children}</SearchProvider>
      <LocationSpy />
    </MemoryRouter>
  );
  return renderHook(() => ({ search: useSearch(), navigate: useNavigate() }), {
    wrapper,
  });
};

const filterParam = () =>
  new URLSearchParams(currentLocation.search).get("filter");

const categoriesParam = () =>
  new URLSearchParams(currentLocation.search).get("categories");

beforeEach(() => {
  mockedSubmitSearch.mockResolvedValue({ results: sampleResults });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("useSearch", () => {
  it("throws when used outside a SearchProvider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useSearch())).toThrow(
      "useSearch must be used within a SearchProvider",
    );
  });
});

describe("SearchProvider", () => {
  describe("initial load", () => {
    it("selects all categories and adds them to the URL when the param is missing", async () => {
      const { result } = renderSearch();

      expect(result.current.categories).toEqual(CATEGORIES);
      await waitFor(() => expect(categoriesParam()).toBe(CATEGORIES.join(",")));
    });

    it("reads the categories already in the URL", async () => {
      const { result } = renderSearch("/search?categories=places,media");

      expect(result.current.categories).toEqual(["places", "media"]);
      await waitFor(() => expect(categoriesParam()).toBe("places,media"));
    });

    it("treats an empty categories param as no categories selected", async () => {
      const { result } = renderSearch("/search?categories=");

      expect(result.current.categories).toEqual([]);
      await waitFor(() => expect(categoriesParam()).toBe(""));
    });

    it("does not search or redirect on its own", async () => {
      const { result } = renderSearch("/explore");

      await waitFor(() => expect(categoriesParam()).toBe(CATEGORIES.join(",")));
      expect(currentLocation.pathname).toBe("/explore");
      expect(mockedSubmitSearch).not.toHaveBeenCalled();
      expect(result.current.results).toEqual([]);
    });

    it("leaves the URL and navigation state alone on other routes", async () => {
      const state = { searchParams: "?categories=places&filter=salmon" };
      const wrapper = ({ children }: { children: ReactNode }) => (
        <MemoryRouter
          initialEntries={[{ pathname: "/explore/places/1", state }]}
        >
          <SearchProvider>{children}</SearchProvider>
          <LocationSpy />
        </MemoryRouter>
      );
      renderHook(() => useSearch(), { wrapper });

      await waitFor(() => expect(currentLocation.pathname).toBe("/explore/places/1"));
      expect(currentLocation.search).toBe("");
      expect(currentLocation.state).toEqual(state);
    });
  });

  describe("categories", () => {
    it("ignores unknown categories in the URL", () => {
      const { result } = renderSearch("/search?categories=places,bogus");

      expect(result.current.categories).toEqual(["places"]);
    });

    it("handleCategoryTypeChange removes a selected category from the URL", () => {
      const { result } = renderSearch("/search?categories=places,media");

      act(() => result.current.handleCategoryTypeChange("places"));

      expect(result.current.categories).toEqual(["media"]);
      expect(categoriesParam()).toBe("media");
    });

    it("handleCategoryTypeChange adds an unselected category to the URL", () => {
      const { result } = renderSearch("/search?categories=places");

      act(() => result.current.handleCategoryTypeChange("sources"));

      expect(result.current.categories).toEqual(["places", "sources"]);
      expect(categoriesParam()).toBe("places,sources");
    });

    it("keeps an empty selection when the last category is deselected", () => {
      const { result } = renderSearch("/search?categories=places");

      act(() => result.current.handleCategoryTypeChange("places"));

      expect(categoriesParam()).toBe("");
      expect(result.current.categories).toEqual([]);
    });

    it("does not search when a category changes", () => {
      const { result } = renderSearch("/explore?categories=places");

      act(() => result.current.handleCategoryTypeChange("media"));

      expect(mockedSubmitSearch).not.toHaveBeenCalled();
    });
  });

  describe("querying", () => {
    it("handleQueryChange updates the query without changing searchedQuery", () => {
      const { result } = renderSearch();

      act(() => result.current.handleQueryChange("salmon"));

      expect(result.current.query).toBe("salmon");
      expect(result.current.searchedQuery).toBe("");
    });

    it("restores the query from the filter param and keeps it after searching", async () => {
      const { result } = renderSearch("/search?categories=places&filter=salmon");

      expect(result.current.query).toBe("salmon");
      expect(result.current.searchedQuery).toBe("salmon");

      await act(() => result.current.handleSearch());

      expect(mockedSubmitSearch).toHaveBeenLastCalledWith({
        categories: ["places"],
        query: "salmon",
      });
      expect(new URLSearchParams(currentLocation.search).get("filter")).toBe(
        "salmon",
      );
    });

    it("handleSearch searches all categories when the param was missing", async () => {
      const { result } = renderSearch();

      await act(() => result.current.handleSearch());

      expect(mockedSubmitSearch).toHaveBeenCalledWith({
        categories: CATEGORIES,
        query: "",
      });
      expect(result.current.results).toEqual(sampleResults);
    });

    it("handleSearch submits the current query and selected categories", async () => {
      const { result } = renderSearch("/explore?categories=places");

      act(() => result.current.handleQueryChange("salmon"));
      await act(() => result.current.handleSearch());

      expect(mockedSubmitSearch).toHaveBeenCalledTimes(1);
      expect(mockedSubmitSearch).toHaveBeenLastCalledWith({
        categories: ["places"],
        query: "salmon",
      });
      expect(result.current.searchedQuery).toBe("salmon");
      expect(result.current.results).toEqual(sampleResults);
    });

    it("handleSearch clears results without calling the API when no categories are selected", async () => {
      const { result } = renderSearch("/search?categories=places");
      await waitFor(() => expect(result.current.results).toEqual(sampleResults));
      expect(mockedSubmitSearch).toHaveBeenCalledTimes(1);

      act(() => result.current.handleCategoryTypeChange("places"));
      act(() => result.current.handleQueryChange("salmon"));
      await act(() => result.current.handleSearch());

      expect(mockedSubmitSearch).toHaveBeenCalledTimes(1);
      expect(result.current.results).toEqual([]);
      expect(result.current.searchedQuery).toBe("salmon");
    });

    it("handleSearch navigates to /search and keeps the selected categories", async () => {
      const { result } = renderSearch("/explore?categories=places,media");

      await act(() => result.current.handleSearch());

      expect(currentLocation.pathname).toBe("/search");
      expect(categoriesParam()).toBe("places,media");
    });

    it("handleSearch stays on /search", async () => {
      const { result } = renderSearch("/search?categories=places");

      await act(() => result.current.handleSearch());

      expect(currentLocation.pathname).toBe("/search");
      expect(categoriesParam()).toBe("places");
    });

    it("keeps previous results and logs when the search fails", async () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const { result } = renderSearch();
      await act(() => result.current.handleSearch());
      expect(result.current.results).toEqual(sampleResults);

      const error = new Error("network down");
      mockedSubmitSearch.mockRejectedValueOnce(error);
      act(() => result.current.handleQueryChange("cedar"));
      await act(() => result.current.handleSearch());

      expect(consoleError).toHaveBeenCalledWith("Search failed", error);
      expect(result.current.results).toEqual(sampleResults);
      expect(result.current.searchedQuery).toBe("");
    });
  });

  describe("handleCategoryAndSearch", () => {
    it("searches with the category removed and updates the URL", async () => {
      const { result } = renderSearch("/search?categories=places,media");
      // uncheck places
      await act(() => result.current.handleCategoryAndSearch("places"));

      await waitFor(() =>
        expect(mockedSubmitSearch).toHaveBeenLastCalledWith({
          categories: ["media"],
          query: "",
        }),
      );
      expect(categoriesParam()).toBe("media");
    });

    it("searches with the category added and updates the URL", async () => {
      const { result } = renderSearch("/search?categories=places");

      act(() => result.current.handleQueryChange("elk"));
      // check activities
      await act(() => result.current.handleCategoryAndSearch("activities"));

      await waitFor(() =>
        expect(mockedSubmitSearch).toHaveBeenLastCalledWith({
          categories: ["places", "activities"],
          query: "elk",
        }),
      );
      expect(categoriesParam()).toBe("places,activities");
      await waitFor(() => expect(result.current.searchedQuery).toBe("elk"));
    });

    it("shows no results when the last category is unchecked", async () => {
      const { result } = renderSearch("/search?categories=places");
      await waitFor(() => expect(result.current.results).toEqual(sampleResults));
      // uncheck places
      await act(() => result.current.handleCategoryAndSearch("places"));

      await waitFor(() => expect(result.current.results).toEqual([]));
      expect(mockedSubmitSearch).toHaveBeenCalledTimes(1);
      expect(result.current.categories).toEqual([]);
      expect(categoriesParam()).toBe("");
    });
  });

  describe("URL sync", () => {
    it("searches from the URL on /search without adding a history entry", async () => {
      const { result } = renderSearch(
        "/search?categories=places&filter=salmon",
      );

      await waitFor(() => expect(result.current.results).toEqual(sampleResults));
      expect(mockedSubmitSearch).toHaveBeenCalledTimes(1);
      expect(mockedSubmitSearch).toHaveBeenLastCalledWith({
        categories: ["places"],
        query: "salmon",
      });
      expect(result.current.query).toBe("salmon");
      expect(currentLocation.key).toBe("default");
    });

    it("does not search again after handleSearch navigates to /search", async () => {
      const { result } = renderSearch("/explore?categories=places");

      act(() => result.current.handleQueryChange("salmon"));
      await act(() => result.current.handleSearch());

      expect(currentLocation.pathname).toBe("/search");
      expect(filterParam()).toBe("salmon");
      expect(mockedSubmitSearch).toHaveBeenCalledTimes(1);
    });

    it("syncs the query, searchedQuery and results when navigating back", async () => {
      const { result } = renderSearchWithNavigate("/search?categories=places");
      await waitFor(() => expect(mockedSubmitSearch).toHaveBeenCalledTimes(1));

      const salmonResults = [{ ...sampleResults[0], headline: "salmon" }];
      const cedarResults = [{ ...sampleResults[0], headline: "cedar" }];
      mockedSubmitSearch.mockResolvedValueOnce({ results: salmonResults });
      act(() => result.current.search.handleQueryChange("salmon"));
      await act(() => result.current.search.handleSearch());
      mockedSubmitSearch.mockResolvedValueOnce({ results: cedarResults });
      act(() => result.current.search.handleQueryChange("cedar"));
      await act(() => result.current.search.handleSearch());
      expect(result.current.search.results).toEqual(cedarResults);

      mockedSubmitSearch.mockResolvedValueOnce({ results: salmonResults });
      // navigate back to the salmon search
      act(() => {
        result.current.navigate(-1);
      });

      await waitFor(() =>
        expect(result.current.search.results).toEqual(salmonResults),
      );
      expect(result.current.search.searchedQuery).toBe("salmon");
      expect(result.current.search.query).toBe("salmon");
      expect(filterParam()).toBe("salmon");
      expect(mockedSubmitSearch).toHaveBeenLastCalledWith({
        categories: ["places"],
        query: "salmon",
      });
    });

    it("ignores results from a superseded search", async () => {
      const { result } = renderSearch("/explore?categories=places");
      let resolveSlow: (value: { results: Result[] }) => void = () => {};
      mockedSubmitSearch.mockImplementationOnce(
        () => new Promise((resolve) => (resolveSlow = resolve)),
      );
      const fastResults = [{ ...sampleResults[0], headline: "fast" }];
      mockedSubmitSearch.mockResolvedValueOnce({ results: fastResults });

      let slowSearch: Promise<void> = Promise.resolve();
      act(() => {
        slowSearch = result.current.handleCategoryAndSearch("media");
      });
      await act(() => result.current.handleCategoryAndSearch("sources"));
      await act(async () => {
        resolveSlow({ results: sampleResults });
        await slowSearch;
      });

      expect(result.current.results).toEqual(fastResults);
      expect(categoriesParam()).toBe("places,media,sources");
    });
  });
});

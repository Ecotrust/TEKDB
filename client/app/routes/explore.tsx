import React, {useEffect} from "react";
import { useSearch } from "../context/searchContext";
import Checkbox from "../components/checkbox";
import SearchInput from "../components/search-input";
import Arrow from "../components/arrow";
import { CATEGORIES } from "../types";

import styles from "./explore.module.css";

const ExploreRoute: React.FC = () => {
  const {
    handleCategoryTypeChange,
    handleSearch,
    handleQueryChange,
    categories,
  } = useSearch();

  // clear the search query on component mount
  useEffect(() => {
    handleQueryChange("");
  }, [])

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleSearch();
  };

  return (
    <div className="container-fluid">
      <div className="row content-row">
        <div className={`col well content-well ${styles.accentBg}`}>
          <section className="container">
            <div className={`${styles.exploreFormRow} row`}>
              <div className={`col ${styles.formWrapper}`}>
                <form className={styles.exploreForm} onSubmit={onSubmit}>
                  <h1>Search &amp; Browse</h1>
                  <p>
                    You can search by term alone and/or add category filters
                    below.
                    <br />
                    To see all items in a category, select checkbox(es) below
                    with no search term.
                    <br />
                    <em>
                      Leave the search bar &amp; checkboxes blank to see
                      everything available.
                    </em>
                  </p>

                  <div className={styles.exploreInputGroup}>
                    <SearchInput
                      onInputChange={handleQueryChange}
                      placeholder="Search"
                      submitValue="GO"
                      showSubmitButton={false}
                    />
                  </div>
                  <div
                    className="row"
                    id="filter-checkboxes"
                    aria-label="category-type-selection"
                  >
                    <div className="col-12 col-xl-2" role="category-group">
                      <p>Categories:</p>
                    </div>
                    {CATEGORIES.map((category) => (
                      <div className="col-lg-2 col-xl-2" role="category-group" key={category}>
                        <Checkbox
                          label={category}
                          checked={categories.includes(category)}
                          onChange={() => handleCategoryTypeChange(category)}
                        />
                      </div>
                    ))}
                  </div>

                  <div className={styles.buttonWrapper}>
                    <button className="btn btn-style" type="submit">
                      Go <Arrow direction="right" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ExploreRoute;

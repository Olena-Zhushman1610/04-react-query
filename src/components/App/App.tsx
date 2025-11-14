import styles from "./App.module.css";
import { Toaster, toast } from "react-hot-toast";
import ErrorMessage from "../ErrorMessage/ErorMessage";
import SearchBar from "../SearchBar/SearchBar";
import ReactPaginate from "react-paginate";
import { useState, useEffect } from "react";
import MovieGrid from "../MovieGrid/MovieGrid";
import MovieModal from "../MovieModal/MovieModal";
import { fetchMovies } from "../../services/movieService";
import type { Movie } from "../../types/movie";

import Loader from "../Loader/Loader";
import { useQuery } from "@tanstack/react-query";

function App() {
  const [query, setQuery] = useState<string>(""); // поточний пошуковий запит
  const [page, setPage] = useState<number>(1); // поточна сторінка
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isError, isSuccess, isLoading } = useQuery({
    queryKey: ["movies", query, page],
    queryFn: () => fetchMovies({ query, page }),
    enabled: !!query,
    placeholderData: (prev) => prev,
    staleTime: 1000 * 60,
  });

  useEffect(() => {
    if (isError) {
      toast.error("Something went wrong while fetching movies.");
    }
  }, [isError]);
  const movies = data?.results || [];
  const totalPages = data?.total_pages || 1;

  const handleSearch = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1); // скидаємо на першу сторінку при новому запиті
    setSelectedMovie(null);
  };

  const handleSelectMovie = (movie: Movie) => {
    setSelectedMovie(movie);
  };

  const handleCloseModal = () => {
    setSelectedMovie(null);
  };

  return (
    <div className={styles.app}>
      <SearchBar onSubmit={handleSearch} />
      <Toaster position="top-center" />
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      {isSuccess && totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={styles.pagination}
          activeClassName={styles.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}

      {!isError && movies.length > 0 && (
        <>
          <MovieGrid movies={movies} onSelect={handleSelectMovie} />
        </>
      )}
      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={handleCloseModal} />
      )}
    </div>
  );
}

export default App;

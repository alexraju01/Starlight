import 'server-only';

import { notFound } from 'next/navigation';
import { cache } from 'react';

import { GenreIds } from '@/types';

import { api } from './api';
import { slugify } from './stringUtils';

/**
 * Slug → genre, or the 404 page. Keeps each side's id: "Drama" is both, "Action" movie-only,
 * "Kids" TV-only. Shared by the layout, its metadata and the page via React `cache`.
 */
export const getGenreOrNotFound = cache(async (genreSlug: string) => {
  const { movieGenres, tvGenres, genresMap } = await api.genre.getAllGenres();
  const movieGenre = movieGenres.find((g) => slugify(g.name) === genreSlug);
  const tvGenre = tvGenres.find((g) => slugify(g.name) === genreSlug);
  const genre = movieGenre ?? tvGenre;
  if (!genre) notFound();

  const ids: GenreIds = { movie: movieGenre?.id, tv: tvGenre?.id };
  return { name: genre.name, ids, genresMap };
});

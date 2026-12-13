import { Genre } from './genre';
import { MediaMode } from './mediaMode';
import { Season } from './seasons';
import { YTNamespace } from './youtube';

/* ---------------------------------- */
/*          Base Types */
/* ---------------------------------- */

type ID = number;

interface BaseMedia {
  id: ID;
  adult: boolean;
  overview: string;
  popularity: number;
  vote_average: number;
  vote_count: number;
  backdrop_path: string | null;
  poster_path: string | null;
  original_language: string;
  /** Detail endpoint only. */
  tagline?: string;
  /** Detail endpoint only, e.g. "Released", "Returning Series". */
  status?: string;
}

/* ---------------------------------- */
/*          Detail sub-types */
/* ---------------------------------- */

interface ProductionCompany {
  id: ID;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

interface ProductionCountry {
  iso_3166_1: string;
  name: string;
}

interface SpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

interface Network {
  id: ID;
  name: string;
  logo_path: string | null;
  origin_country: string;
}

interface Creator {
  id: ID;
  name: string;
  profile_path: string | null;
}

interface Episode {
  id: ID;
  name: string;
  air_date: string;
  episode_number: number;
  season_number: number;
}

/* ---------------------------------- */
/*          Movie Types */
/* ---------------------------------- */

interface Movie extends BaseMedia {
  media_type: MediaMode.MOVIE;
  title: string;
  original_title: string;
  release_date: string;
  runtime: number;
  budget: number;
  revenue: number;
  imdb_id: string;
  video: boolean;
  genres?: Genre[];
  genre_ids?: number[];
  production_countries: ProductionCountry[];
  production_companies?: ProductionCompany[];
  belongs_to_collection?: object | null;
}

/* ---------------------------------- */
/*          TV Types */
/* ---------------------------------- */

interface TVShow extends BaseMedia {
  media_type: MediaMode.TV;
  name: string;
  original_name: string;
  first_air_date: string;
  last_air_date: string;
  in_production: boolean;
  type: string;
  genres?: Genre[];
  genre_ids?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  seasons?: Season[];
  networks?: Network[];
  created_by?: Creator[];
  last_episode_to_air?: Episode | null;
  next_episode_to_air?: Episode | null;
  origin_country: string[];
  languages?: string[];
  spoken_languages?: SpokenLanguage[];
  production_countries: ProductionCountry[];
  production_companies?: ProductionCompany[];
}

/* ---------------------------------- */
/*          Unified Types */
/* ---------------------------------- */
type Media = Movie | TVShow;

export type MediaListItem = (Movie & { genre_ids: number[] }) | (TVShow & { genre_ids: number[] });

/* ---------------------------------- */
/*          Extended Types */
/* ---------------------------------- */

export type MovieWithLogos = Movie & {
  logoImage?: string;
};

export type MediaWithDetails = (Movie | TVShow) & {
  genre_ids: number[];
  number_of_seasons?: number;
  logoImage?: string;
  /** Movie details only (appended): age ratings per country and release type. */
  release_dates?: {
    results: {
      iso_3166_1: string;
      release_dates: { certification: string; type: number }[];
    }[];
  };
  /** TV details only (appended): one age rating per country. */
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
};

/* ---------------------------------- */
/*          API Responses */
/* ---------------------------------- */

export interface APIResponse<T = Media> {
  page?: number;
  results: T[];
  total_pages?: number;
  total_results?: number;
}

/* ---------------------------------- */
/*          Global Types */
/* ---------------------------------- */

declare global {
  interface Window {
    /** Set once the YouTube IFrame API script has loaded. */
    YT?: YTNamespace;
    /** Called by the YouTube IFrame API script once `YT` is ready. */
    onYouTubeIframeAPIReady?: () => void;
  }
}

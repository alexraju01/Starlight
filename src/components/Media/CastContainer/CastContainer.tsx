import SectionHeading from '@/components/Navigation/SectionHeading';
import Link from '@/components/ui/IntentLink';
import ScrollRow from '@/components/ui/ScrollRow';
import { ROUTES } from '@/constants/route';
import { Credits } from '@/types/cast';
import { pluralize } from '@/utils/format';

import PersonAvatar from './PersonAvatar';

interface Props {
  credits: Credits;
}

/** Top cast (role, and episode count for TV) in a scrollable row, then key crew. All link to their person pages. */
export default function CastContainer({ credits }: Props) {
  const { cast, keyCrew } = credits;
  if (cast.length === 0 && keyCrew.length === 0) return null;

  return (
    <div className="flex flex-col gap-[28px] lg:gap-[32px]">
      {cast.length > 0 && (
        <section aria-labelledby="cast-heading">
          <ScrollRow
            heading={<SectionHeading id="cast-heading">Top Cast</SectionHeading>}
            label="Top cast"
            listClassName="gap-[4px] pt-[4px] pb-[8px] lg:gap-[8px]"
          >
            {cast.map((person) => (
              <li key={person.id} className="w-[116px] shrink-0 snap-start lg:w-[132px]">
                <Link
                  href={ROUTES.PERSON(person.id, person.name)}
                  className="group flex flex-col items-center rounded-[12px] pb-[4px] text-center"
                >
                  <PersonAvatar
                    name={person.name}
                    profilePath={person.profilePath}
                    sizeClass="size-[96px] lg:size-[112px]"
                    sizes="112px"
                  />
                  <p className="mt-[12px] line-clamp-2 text-[14px] leading-[1.3] font-semibold text-white decoration-white/40 underline-offset-2 group-hover:underline">
                    {person.name}
                  </p>
                  {person.character && (
                    <p className="mt-[4px] line-clamp-2 text-[13px] leading-[1.35] text-white/55">
                      {person.character}
                    </p>
                  )}
                  {person.episodeCount ? (
                    <p className="mt-[6px] rounded-full bg-white/[0.06] px-[8px] py-[2px] text-[11px] font-medium text-white/50">
                      {pluralize(person.episodeCount, 'episode')}
                    </p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ScrollRow>
        </section>
      )}

      {keyCrew.length > 0 && (
        <section aria-labelledby="crew-heading">
          <h3
            id="crew-heading"
            className="text-[12px] font-semibold tracking-[0.08em] text-white/40 uppercase"
          >
            Behind the camera
          </h3>
          <ul className="mt-[14px] grid grid-cols-2 gap-[10px] sm:flex sm:flex-wrap sm:gap-[12px]">
            {keyCrew.flatMap((credit) =>
              credit.people.map((person) => (
                <li key={`${credit.job}-${person.id}`} className="min-w-0">
                  <Link
                    href={ROUTES.PERSON(person.id, person.name)}
                    className="group flex min-w-0 items-center gap-[10px] rounded-[14px] border border-white/[0.08] bg-white/[0.03] py-[6px] pr-[12px] pl-[6px] transition-colors hover:border-white/25 hover:bg-white/[0.07] sm:gap-[12px] sm:rounded-full sm:pr-[18px]"
                  >
                    <PersonAvatar
                      name={person.name}
                      profilePath={person.profilePath}
                      sizeClass="size-[38px]"
                      sizes="44px"
                      initialsClass="text-[13px]"
                    />
                    <div className="min-w-0 leading-[1.25]">
                      <p className="line-clamp-2 text-[14px] font-semibold text-white sm:line-clamp-1">
                        {person.name}
                      </p>
                      <p className="text-[12px] text-white/50">{credit.job}</p>
                    </div>
                  </Link>
                </li>
              )),
            )}
          </ul>
        </section>
      )}
    </div>
  );
}

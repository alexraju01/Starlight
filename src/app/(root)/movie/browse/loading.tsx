import FilteredView from '@/components/Navigation/FilteredView';
import GridSkeleton from '@/components/Skeletons/GridSkeleton';

/** While a filtered view loads; the header and filters stay in place. */
export default function Loading() {
  return (
    <FilteredView>
      <div className="page-gutter pt-[60px] lg:pt-[76px]">
        <GridSkeleton />
      </div>
    </FilteredView>
  );
}

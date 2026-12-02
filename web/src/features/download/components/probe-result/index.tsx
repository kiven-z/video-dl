import type { ProbeResult as ProbeResultData } from '@/features/download/types/probe';

import { Dispatch, SetStateAction } from 'react';

import { PlaylistProbeView } from './list';
import { ItemProbeView, ProbeResultCard } from './list-item';

import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';

interface ProbeResultProps {
  data?: ProbeResultData;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  selectedUrls: string[];
  onSelectedUrlsChange: Dispatch<SetStateAction<string[]>>;
}

export default function ProbeResult(props: ProbeResultProps) {
  if (props.isPending) {
    return (
      <ProbeResultCard>
        <Loading />
      </ProbeResultCard>
    );
  }

  if (props.isError) {
    return (
      <ProbeResultCard>
        <div>{props.error?.message}</div>
      </ProbeResultCard>
    );
  }

  if (!props.data) {
    return (
      <ProbeResultCard>
        <NoData />
      </ProbeResultCard>
    );
  }

  if ((props.data.entries?.length ?? 0) > 0) {
    return (
      <PlaylistProbeView
        result={props.data}
        selectedUrls={props.selectedUrls}
        onSelectedUrlsChange={props.onSelectedUrlsChange}
      />
    );
  }

  return <ItemProbeView result={props.data} />;
}

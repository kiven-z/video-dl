import { Dispatch, PropsWithChildren, SetStateAction } from 'react';

import { ProbeMetadata } from '../../api';

import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ProbeResultProps {
  data?: ProbeMetadata;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  selectedUrls: string[];
  onSelectedUrlsChange: Dispatch<SetStateAction<string[]>>;
}

export default function ProbeResult(props: ProbeResultProps) {
  if (props.isPending)
    return (
      <ProbeResultCard>
        <Loading />
      </ProbeResultCard>
    );

  if (props.isError)
    return (
      <ProbeResultCard>
        <div>{props.error?.message}</div>
      </ProbeResultCard>
    );

  if (!props.data)
    return (
      <ProbeResultCard>
        <NoData />
      </ProbeResultCard>
    );

  return (
    <ProbeResultCard>
      <pre className="w-full min-w-0 break-all whitespace-pre-wrap">{JSON.stringify(props.data, null, 2)}</pre>
    </ProbeResultCard>
  );
}

function ProbeResultCard({ children }: PropsWithChildren) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>解析结果</CardTitle>
      </CardHeader>

      <CardContent className="min-w-0 overflow-hidden">{children}</CardContent>
    </Card>
  );
}

import DownloadOptions from './components/download-options';
import ProbeResult from './components/probe-result';

export default function DownloadPage() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">下载</h1>
      </div>

      <DownloadOptions />
      <ProbeResult />
    </section>
  );
}

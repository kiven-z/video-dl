import DependenciesSection from './components/dependencies-section';
import OverviewSection from './components/overview-section';

function Health() {
  return (
    <div className="flex flex-col gap-4">
      <OverviewSection />
      <DependenciesSection />
    </div>
  );
}

export default Health;

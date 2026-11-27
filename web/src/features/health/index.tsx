import DependenciesSection from './components/dependencies-section';
import ServiceSection from './components/service-section';

export default function HealthPage() {
  return (
    <div className="flex flex-col gap-4">
      <ServiceSection />
      <DependenciesSection />
    </div>
  );
}

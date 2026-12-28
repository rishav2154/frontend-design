import type { PhoneCoverBrand, PhoneCoverModel } from '@/lib/phoneCoverCatalog';

interface DeviceSelectorProps {
  brands: PhoneCoverBrand[];
  models: PhoneCoverModel[];
  selectedBrand: string;
  selectedModel: string;
  onBrandChange: (value: string) => void;
  onModelChange: (value: string) => void;
  loadingModels?: boolean;
}

export function DeviceSelector({
  brands,
  models,
  selectedBrand,
  selectedModel,
  onBrandChange,
  onModelChange,
  loadingModels,
}: DeviceSelectorProps) {
  return (
    <section className="pc-box" aria-labelledby="choose-phone-heading">
      <div className="pc-box-header">
        <span className="pc-box-number" aria-hidden="true">1</span>
        <div>
          <h2 id="choose-phone-heading" className="pc-box-title">Choose your phone</h2>
          <p className="pc-box-sub">We will only show compatible models.</p>
        </div>
      </div>

      <div className="grid gap-4 text-sm font-medium sm:grid-cols-2">
        <label className="min-w-0 space-y-2">
          <span>Brand</span>
          <select
            id="pc-brand"
            className="pc-select"
            value={selectedBrand}
            onChange={(event) => onBrandChange(event.target.value)}
          >
            <option value="">{brands.length ? 'Select brand' : 'Loading brands…'}</option>
            {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
          </select>
        </label>

        <label className="min-w-0 space-y-2">
          <span>Model</span>
          <select
            id="pc-model"
            className="pc-select"
            value={selectedModel}
            disabled={!selectedBrand || loadingModels || models.length === 0}
            onChange={(event) => onModelChange(event.target.value)}
          >
            <option value="">
              {!selectedBrand ? 'Select brand first'
                : loadingModels ? 'Loading models…'
                : models.length ? 'Select model' : 'No compatible models'}
            </option>
            {models.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
          </select>
        </label>
      </div>
    </section>
  );
}

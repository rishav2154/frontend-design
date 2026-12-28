import { SearchableSelect, type SearchableOption } from './SearchableSelect';

interface DeviceSelectorProps {
  brands: SearchableOption[];
  models: SearchableOption[];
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

      <div className="pc-fields">
        <div className="pc-field">
          <label htmlFor="pc-brand" className="pc-field-label">Brand</label>
          <SearchableSelect
            options={brands}
            value={selectedBrand}
            onChange={onBrandChange}
            placeholder={brands.length === 0 ? 'Loading brands…' : 'Select brand'}
            ariaLabel="Select phone brand"
            emptyText="No brands available."
            searchPlaceholder="Search brands"
          />
        </div>

        <div className="pc-field">
          <label htmlFor="pc-model" className="pc-field-label">Model</label>
          <SearchableSelect
            options={models}
            value={selectedModel}
            onChange={onModelChange}
            disabled={!selectedBrand}
            placeholder={
              !selectedBrand
                ? 'Select brand first'
                : loadingModels
                  ? 'Loading models…'
                  : models.length === 0
                    ? 'No compatible models'
                    : 'Select model'
            }
            ariaLabel="Select phone model"
            emptyText="No compatible models for this brand."
            searchPlaceholder="Search models"
          />
        </div>
      </div>
    </section>
  );
}

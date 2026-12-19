import React, { useId } from 'react';
import {
  BANGLADESH_DIVISIONS,
  getDistrictsByDivision,
  getUpazilasByDistrict,
} from '../data/bangladeshLocations';

interface LocationCascadeFieldsProps {
  division: string;
  district: string;
  upazila: string;
  onChangeDivision: (division: string) => void;
  onChangeDistrict: (district: string) => void;
  onChangeUpazila: (upazila: string) => void;
  required?: boolean;
  compact?: boolean;
  divisionLabel?: string;
  districtLabel?: string;
  upazilaLabel?: string;
}

export const LocationCascadeFields: React.FC<LocationCascadeFieldsProps> = ({
  division,
  district,
  upazila,
  onChangeDivision,
  onChangeDistrict,
  onChangeUpazila,
  required = false,
  compact = false,
  divisionLabel = 'বিভাগ',
  districtLabel = 'জেলা',
  upazilaLabel = 'উপজেলা / থানা',
}) => {
  const listId = useId();
  const districtOptions = getDistrictsByDivision(division);
  const upazilaOptions = getUpazilasByDistrict(district);

  const inputClass = compact
    ? 'w-full border border-neutral-300 rounded p-2 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900'
    : 'w-full border border-neutral-300 rounded-lg p-2.5 bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900';

  const handleDivisionSelect = (nextDiv: string) => {
    onChangeDivision(nextDiv);
    const nextDistricts = getDistrictsByDivision(nextDiv);
    const stillValid = nextDistricts.some((d) => d.bn === district || d.en === district);
    if (!stillValid) {
      onChangeDistrict(nextDistricts[0]?.bn || '');
      onChangeUpazila('');
    }
  };

  const handleDistrictSelect = (nextDist: string) => {
    onChangeDistrict(nextDist);
    const nextUpazilas = getUpazilasByDistrict(nextDist);
    if (upazila && nextUpazilas.length > 0 && !nextUpazilas.includes(upazila)) {
      onChangeUpazila('');
    }
  };

  return (
    <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-3 gap-2.5' : 'sm:grid-cols-3 gap-3'}`}>
      <div>
        <label className="font-semibold text-neutral-700 block mb-1">
          {divisionLabel}{required ? ' *' : ''}
        </label>
        <select
          required={required}
          value={division}
          onChange={(e) => handleDivisionSelect(e.target.value)}
          className={inputClass}
        >
          <option value="">নির্বাচন করুন</option>
          {BANGLADESH_DIVISIONS.map((d) => (
            <option key={d.value} value={d.value}>
              {d.bn} ({d.en})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="font-semibold text-neutral-700 block mb-1">
          {districtLabel}{required ? ' *' : ''}
        </label>
        <select
          required={required}
          value={district}
          onChange={(e) => handleDistrictSelect(e.target.value)}
          className={inputClass}
        >
          <option value="">নির্বাচন করুন</option>
          {districtOptions.map((d) => (
            <option key={`${d.division}-${d.en}`} value={d.bn}>
              {d.bn} ({d.en})
            </option>
          ))}
          {district && !districtOptions.some((d) => d.bn === district || d.en === district) && (
            <option value={district}>{district}</option>
          )}
        </select>
      </div>

      <div>
        <label className="font-semibold text-neutral-700 block mb-1">
          {upazilaLabel}{required ? ' *' : ''}
        </label>
        <input
          type="text"
          list={listId}
          required={required}
          value={upazila}
          onChange={(e) => onChangeUpazila(e.target.value)}
          placeholder={upazilaOptions[0] ? `যেমন: ${upazilaOptions[0]}` : 'উপজেলা বা থানার নাম'}
          className={inputClass}
        />
        <datalist id={listId}>
          {upazilaOptions.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>
      </div>
    </div>
  );
};

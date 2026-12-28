interface ProductInformationProps {
  category: string;
  title: string;
  subtitle: string;
}

export function ProductInformation({ category, title, subtitle }: ProductInformationProps) {
  return (
    <div className="pc-info">
      {category && <p className="pc-category">{category}</p>}
      <h1 className="pc-title">{title}</h1>
      {subtitle && <p className="pc-subtitle">{subtitle}</p>}
    </div>
  );
}

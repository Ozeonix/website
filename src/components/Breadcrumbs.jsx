import { Link } from "@tanstack/react-router";
import { LuChevronRight } from "react-icons/lu";

export default function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav className="oz-breadcrumbs" aria-label="Breadcrumb">
      <ol className="oz-breadcrumbs__list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.to || item.label} className="oz-breadcrumbs__item">
              {idx > 0 && (
                <LuChevronRight
                  size={14}
                  aria-hidden="true"
                  className="oz-breadcrumbs__sep"
                />
              )}
              {isLast || !item.to ? (
                <span aria-current="page" className="oz-breadcrumbs__current">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} params={item.params} className="oz-breadcrumbs__link">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}


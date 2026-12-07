import { tr } from "@/i18n";
import "./Search.css";

export default function Search() {
  return (
    <div className="search">
      <input type="text" placeholder={tr("Search...")} className="search-input" />
    </div>
  );
}
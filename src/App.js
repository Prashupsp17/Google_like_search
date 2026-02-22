import "./styles.css";
import { useState, useEffect, useRef } from "react";

export default function App() {
  // -------------------- State --------------------
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const outsideRef = useRef(null);

  // -------------------- API Call --------------------
  const apiCall = async () => {
    if (!search.trim()) {
      setProducts([]);
      return;
    }

    try {
      const res = await fetch(
        `https://dummyjson.com/recipes/search?q=${search}`
      );
      const data = await res.json();
      setProducts(data.recipes || []);
    } catch (error) {
      console.error("API Error:", error);
      setProducts([]);
    }
  };

  // -------------------- Debounce Effect --------------------
  useEffect(() => {
    const timer = setTimeout(() => {
      apiCall();
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // -------------------- Outside Click --------------------
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        outsideRef.current &&
        !outsideRef.current.contains(e.target)
      ) {
        setProducts([]);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // -------------------- Keyboard Navigation --------------------
  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      setActiveIndex((prev) =>
        prev < products.length - 1 ? prev + 1 : prev
      );
    }

    if (e.key === "ArrowUp") {
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
    }

    if (e.key === "Enter" && activeIndex >= 0) {
      setSearch(products[activeIndex].name);
      setProducts([]);
      setActiveIndex(-1);
    }
  };

  // -------------------- JSX --------------------
  return (
    <div className="App">
      <h1>Autocomplete Search</h1>

      <div
        ref={outsideRef}
        style={{
          position: "relative",
          width: "300px"
        }}
      >
        <input
          value={search}
          style={{ width: "100%" }}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            setSearch(e.target.value);
            setActiveIndex(-1);
          }}
        />

        {search && products.length > 0 && (
          <div
            style={{
              position: "absolute",
              zIndex: 99,
              width: "100%",
              backgroundColor: "yellow",
              border: "2px solid black"
            }}
          >
            {products.map((item, index) => (
              <div
                key={item.id}
                style={{
                  padding: "8px",
                  cursor: "pointer",
                  backgroundColor:
                    index === activeIndex
                      ? "white"
                      : "yellow"
                }}
              >
                {item.name}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
import { memo } from "react";
import { motion, type Transition } from "framer-motion";

interface CategoryFilterProps {
  categories: string[];
  selected: string;
  onSelect: (value: string) => void;
}

const spring: Transition = { type: "spring", stiffness: 320 };

const CategoryFilter = ({
  categories,
  selected,
  onSelect,
}: CategoryFilterProps) => (
  <div className="flex flex-wrap justify-center gap-3">
    {categories.map((category) => (
      <motion.button
        key={category}
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={spring}
        onClick={() => onSelect(category)}
        className={
          selected === category
            ? "px-5 py-2.5 rounded-full text-sm font-medium bg-accent text-white shadow-lg shadow-accent-soft transition-colors dark:shadow-accent/30"
            : "px-5 py-2.5 rounded-full text-sm font-medium border border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
        }
      >
        {category}
      </motion.button>
    ))}
  </div>
);

export default memo(CategoryFilter);


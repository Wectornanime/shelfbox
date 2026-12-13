import { SearchField, toast } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Fab from "@components/fab";

import CollectionCard from "@/ui/components/collections/collectionCard";
import SortSelect from "@/ui/components/sortSelect";
import { PlusCircleIcon } from "@/ui/icons";
import PageHeader from "@/ui/components/pageHeader";
import useListCollections from "@/ui/hooks/collections/useListCollections";
import useDebouncedValue from "@/ui/hooks/useDebouncedValue";
import { CollectionSortField, SortDirection } from "@/domain/models/list.model";

const SORT_OPTIONS: Array<{ value: CollectionSortField; label: string }> = [
  { value: "createdAt", label: "Data de criação" },
  { value: "name", label: "Nome" },
];

export default function IndexPage() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [sortBy, setSortBy] = useState<CollectionSortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const debouncedTerm = useDebouncedValue(term);
  const isSearching = debouncedTerm.trim().length > 0;
  const { collections, loading, error } = useListCollections({
    term: debouncedTerm,
    sortBy,
    sortDirection,
  });

  useEffect(() => {
    if (!error) return;

    toast.danger("Erro ao carregar coleções", {
      description: error.message,
    });
  }, [error]);

  return (
    <>
      <PageHeader title="ShelfBox" />

      <div className="flex w-full items-center gap-2">
        <SearchField
          className="min-w-0 flex-1"
          name="search"
          value={term}
          onChange={setTerm}
          onClear={() => setTerm("")}
        >
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input
              className="w-full"
              placeholder="Buscar coleções..."
            />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>

        <SortSelect
          ariaLabel="Ordenar coleções"
          direction={sortDirection}
          options={SORT_OPTIONS}
          sortBy={sortBy}
          onDirectionChange={setSortDirection}
          onSortChange={setSortBy}
        />
      </div>

      <section className="flex justify-center gap-3 flex-wrap">
        {loading ? (
          <p>
            {isSearching ? "Buscando coleções..." : "Carregando coleções..."}
          </p>
        ) : error ? (
          <p>Erro ao carregar coleções.</p>
        ) : collections.length === 0 ? (
          <p>
            {isSearching
              ? `Nenhuma coleção encontrada para "${debouncedTerm.trim()}".`
              : "Nenhuma coleção cadastrada."}
          </p>
        ) : (
          collections.map((item) => (
            <CollectionCard
              key={item.id}
              icon={item.icon}
              id={item.id}
              title={item.name}
            />
          ))
        )}
      </section>

      <Fab
        icon={<PlusCircleIcon />}
        label="Adicionar"
        onClick={() => navigate("/collections/new")}
      />
    </>
  );
}

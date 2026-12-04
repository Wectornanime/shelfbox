import { SearchField, toast } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Fab from "@components/fab";

import CollectionCard from "@/ui/components/collections/collectionCard";
import { PlusCircleIcon } from "@/ui/icons";
import PageHeader from "@/ui/components/pageHeader";
import useCollections from "@/ui/hooks/collections/useCollections";
import useDebouncedValue from "@/ui/hooks/useDebouncedValue";

export default function IndexPage() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const debouncedTerm = useDebouncedValue(term);
  const isSearching = debouncedTerm.trim().length > 0;
  const { collections, loading, error } = useCollections({
    term: debouncedTerm,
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

      <SearchField
        name="search"
        value={term}
        onChange={setTerm}
        onClear={() => setTerm("")}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input
            className="w-70"
            placeholder="Buscar coleções..."
          />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>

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

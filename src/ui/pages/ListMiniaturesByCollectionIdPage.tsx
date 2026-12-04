import { Link, useNavigate, useParams } from "react-router-dom";
import { SearchField, toast } from "@heroui/react";
import { useEffect, useState } from "react";
import Fab from "@components/fab";

import MiniatureCard from "../components/miniatureCard";

import PageHeader from "@/ui/components/pageHeader";
import { BackIcon, InfoIcon, PlusCircleIcon } from "@/ui/icons";
import useMiniaturesByCollection from "@/ui/hooks/miniatures/useMiniaturesByCollection";
import useDebouncedValue from "@/ui/hooks/useDebouncedValue";

export default function ListMiniaturesByCollectionIdPage() {
  const navigate = useNavigate();
  const { collectionId } = useParams<{ collectionId: string }>();
  const [term, setTerm] = useState("");
  const debouncedTerm = useDebouncedValue(term);
  const isSearching = debouncedTerm.trim().length > 0;
  const { miniatures, loading, error } = useMiniaturesByCollection(
    collectionId,
    {
      term: debouncedTerm,
    },
  );

  useEffect(() => {
    if (!error) return;

    toast.danger("Erro ao carregar miniaturas", {
      description: error,
    });
  }, [error]);

  return (
    <>
      <PageHeader
        left={
          <Link to="/">
            <BackIcon />
          </Link>
        }
        right={
          <Link to={`info`}>
            <InfoIcon />
          </Link>
        }
        title="ShelfBox"
      />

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
            placeholder="Buscar miniaturas..."
          />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>

      <section className="flex justify-center gap-3 flex-wrap">
        <section className="flex justify-center gap-3 flex-wrap">
          {loading ? (
            <p>
              {isSearching
                ? "Buscando miniaturas..."
                : "Carregando miniaturas..."}
            </p>
          ) : error ? (
            <p>Erro ao carregar miniaturas.</p>
          ) : miniatures.length === 0 ? (
            <p>
              {isSearching
                ? `Nenhuma miniatura encontrada para "${debouncedTerm.trim()}".`
                : "Nenhuma miniatura cadastrada."}
            </p>
          ) : (
            miniatures.map((miniature) => (
              <MiniatureCard
                key={miniature.id}
                id={miniature.id}
                image={miniature.images[0]}
                title={miniature.name}
              />
            ))
          )}
        </section>
      </section>

      <Fab
        icon={<PlusCircleIcon />}
        label="Adicionar"
        onClick={() => navigate(`/collections/${collectionId}/miniatures/new`)}
      />
    </>
  );
}

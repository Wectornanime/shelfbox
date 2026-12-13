import { Link, useNavigate, useParams } from "react-router-dom";
import { SearchField, toast } from "@heroui/react";
import { useEffect, useState } from "react";
import Fab from "@components/fab";

import MiniatureCard from "../components/miniatureCard";

import MiniatureFilterPanel from "@/ui/components/miniatureFilterPanel";
import PageHeader from "@/ui/components/pageHeader";
import SortSelect from "@/ui/components/sortSelect";
import { BackIcon, GalleryIcon, InfoIcon, PlusCircleIcon } from "@/ui/icons";
import useListMiniaturesByCollection from "@/ui/hooks/miniatures/useListMiniaturesByCollection";
import useGetMiniatureFilterOptions from "@/ui/hooks/miniatures/useGetMiniatureFilterOptions";
import useUpdateMiniature from "@/ui/hooks/miniatures/useUpdateMiniature";
import useDebouncedValue from "@/ui/hooks/useDebouncedValue";
import {
  MiniatureFilters,
  MiniatureSortField,
  SortDirection,
} from "@/domain/models/list.model";
import { countActiveMiniatureFilters } from "@/domain/utils/list";

const SORT_OPTIONS: Array<{ value: MiniatureSortField; label: string }> = [
  { value: "createdAt", label: "Data de criação" },
  { value: "name", label: "Nome" },
  { value: "brand", label: "Marca" },
  { value: "scale", label: "Escala" },
  { value: "favorite", label: "Favorito" },
  { value: "acquired", label: "Adquirido" },
];

export default function ListMiniaturesByCollectionIdPage() {
  const navigate = useNavigate();
  const { collectionId } = useParams<{ collectionId: string }>();
  const [term, setTerm] = useState("");
  const [filters, setFilters] = useState<MiniatureFilters>({});
  const [sortBy, setSortBy] = useState<MiniatureSortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const debouncedTerm = useDebouncedValue(term);
  const isSearching = debouncedTerm.trim().length > 0;
  const activeFilterCount = countActiveMiniatureFilters(filters);
  const hasFilters = activeFilterCount > 0;
  const { miniatures, loading, error, reload } = useListMiniaturesByCollection(
    collectionId,
    {
      term: debouncedTerm,
      filters,
      sortBy,
      sortDirection,
    },
  );
  const {
    options: filterOptions,
    loading: filterOptionsLoading,
    reload: reloadFilterOptions,
  } = useGetMiniatureFilterOptions(collectionId);
  const { updateMiniature } = useUpdateMiniature();

  async function updateMiniatureFields(
    id: string,
    data: { favorite?: boolean; acquired?: boolean },
  ) {
    try {
      await updateMiniature({ id, data });

      await Promise.all([reload(), reloadFilterOptions()]);
    } catch (error) {
      toast.danger("Erro ao atualizar miniatura", {
        description:
          error instanceof Error
            ? error.message
            : "Não foi possível atualizar a miniatura.",
      });
    }
  }

  useEffect(() => {
    setFilters({});
  }, [collectionId]);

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
          <div className="flex items-center gap-3">
            <Link aria-label="Abrir galeria da coleção" to="gallery">
              <GalleryIcon />
            </Link>
            <Link aria-label="Abrir informações da coleção" to={`info`}>
              <InfoIcon />
            </Link>
          </div>
        }
        title="ShelfBox"
      />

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
              placeholder="Buscar miniaturas..."
            />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>

        <SortSelect
          ariaLabel="Ordenar miniaturas"
          direction={sortDirection}
          options={SORT_OPTIONS}
          sortBy={sortBy}
          onDirectionChange={setSortDirection}
          onSortChange={setSortBy}
        />
      </div>

      <div className="flex flex-col items-center gap-3">
        <MiniatureFilterPanel
          filters={filters}
          loading={filterOptionsLoading}
          options={filterOptions}
          onChange={setFilters}
          onClear={() => setFilters({})}
        />
      </div>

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
              {isSearching && hasFilters
                ? `Nenhuma miniatura encontrada para "${debouncedTerm.trim()}" com os filtros selecionados.`
                : isSearching
                  ? `Nenhuma miniatura encontrada para "${debouncedTerm.trim()}".`
                  : hasFilters
                    ? "Nenhuma miniatura encontrada com os filtros selecionados."
                    : "Nenhuma miniatura cadastrada."}
            </p>
          ) : (
            miniatures.map((miniature) => (
              <MiniatureCard
                key={miniature.id}
                acquired={miniature.acquired}
                favorite={miniature.favorite}
                id={miniature.id}
                image={miniature.images[0]}
                title={miniature.name}
                onToggleAcquired={() =>
                  updateMiniatureFields(miniature.id, {
                    acquired: !miniature.acquired,
                  })
                }
                onToggleFavorite={() =>
                  updateMiniatureFields(miniature.id, {
                    favorite: !miniature.favorite,
                  })
                }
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

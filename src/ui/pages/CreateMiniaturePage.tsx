import {
  Input,
  Label,
  NumberField,
  Switch,
  TextField,
  toast,
} from "@heroui/react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import PageHeader from "@/ui/components/pageHeader";
import Fab from "@/ui/components/fab";
import MiniatureAlbum from "@/ui/components/miniatureAlbum";
import TagInput from "@/ui/components/tagInput";
import { BackIcon, CheckCircleIcon } from "@/ui/icons";
import useAlbumDraft from "@/ui/hooks/miniatures/useAlbumDraft";
import useCreateMiniature from "@/ui/hooks/miniatures/useCreateMiniature";
import useListTags from "@/ui/hooks/tags/useListTags";
import { parseDateInputValue } from "@/ui/utils/dateInput";

export default function CreateMiniaturePage() {
  const navigate = useNavigate();
  const { collectionId } = useParams<{ collectionId: string }>();
  const { createMiniature, loading } = useCreateMiniature();
  const { tags: tagOptions } = useListTags();

  const album = useAlbumDraft();

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [scale, setScale] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [favorite, setFavorite] = useState(false);
  const [acquired, setAcquired] = useState(true);
  const [acquiredAt, setAcquiredAt] = useState("");

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;

    toast.danger("Erro ao cadastrar miniatura", {
      description: error,
    });
  }, [error]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setError(null);

      await createMiniature({
        collectionId: collectionId || "",
        name,
        brand,
        scale,
        quantity: Number.isFinite(quantity) ? quantity : 1,
        favorite,
        acquired,
        acquiredAt: parseDateInputValue(acquiredAt),
        images: album.items.flatMap((item) => (item.file ? [item.file] : [])),
        tags,
      });

      toast.success("Miniatura cadastrada com sucesso");
      navigate(`/collections/${collectionId}`);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to create item.",
      );
    }
  }

  return (
    <>
      <PageHeader
        left={
          <Link to={`/collections/${collectionId}`}>
            <BackIcon />
          </Link>
        }
        title="Nova miniatura"
      />

      <main className="mx-auto w-full max-w-4xl pb-28 pt-4 sm:pt-8">
        <section className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
          <div className="rounded-3xl bg-surface-secondary p-3 shadow-sm sm:p-5">
            <MiniatureAlbum
              isDisabled={loading}
              items={album.items}
              onAdd={album.addFiles}
              onRemove={album.removeItem}
              onSetCover={album.setCover}
            />
          </div>

          <div className="min-w-0 flex flex-col gap-4 md:py-4">
            <form
              className="flex w-full flex-col gap-4"
              id="create-miniature-form"
              onSubmit={handleSubmit}
            >
              <TextField isRequired name="name" value={name} onChange={setName}>
                <Label>Nome</Label>
                <Input placeholder="Ex.: Nissan Skyline GT-R" />
              </TextField>

              <TextField
                isRequired
                name="brand"
                value={brand}
                onChange={setBrand}
              >
                <Label>Marca</Label>
                <Input placeholder="Ex.: Hot Wheels" />
              </TextField>

              <TextField
                isRequired
                name="scale"
                value={scale}
                onChange={setScale}
              >
                <Label>Escala</Label>
                <Input placeholder="Ex.: 1:64" />
              </TextField>

              <TagInput options={tagOptions} value={tags} onChange={setTags} />

              <NumberField
                className="w-full"
                minValue={1}
                name="quantity"
                value={quantity}
                onChange={setQuantity}
              >
                <Label>Quantidade</Label>
                <NumberField.Group>
                  <NumberField.DecrementButton />
                  <NumberField.Input />
                  <NumberField.IncrementButton />
                </NumberField.Group>
              </NumberField>

              <Switch
                isSelected={acquired}
                name="acquired"
                onChange={(value) => {
                  setAcquired(value);

                  if (!value) setAcquiredAt("");
                }}
              >
                <Switch.Content>
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  Adquirido
                </Switch.Content>
              </Switch>

              <TextField
                className="w-full"
                isDisabled={!acquired}
                name="acquiredAt"
                type="date"
                value={acquiredAt}
                onChange={setAcquiredAt}
              >
                <Label>Data de aquisição</Label>
                <Input />
              </TextField>

              <Switch
                isSelected={favorite}
                name="favorite"
                onChange={setFavorite}
              >
                <Switch.Content>
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  Favorito
                </Switch.Content>
              </Switch>
            </form>
          </div>
        </section>
      </main>

      <Fab
        form="create-miniature-form"
        icon={<CheckCircleIcon />}
        isDisabled={loading}
        label="Criar miniatura"
        type="submit"
      />
    </>
  );
}

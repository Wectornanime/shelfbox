import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Button,
  Card,
  Input,
  Label,
  NumberField,
  Switch,
  TextArea,
  TextField,
  toast,
} from "@heroui/react";

import PageHeader from "@/ui/components/pageHeader";
import Fab from "@/ui/components/fab";
import UserDialogConfirm from "@/ui/components/userDialogConfirm";
import { BackIcon, SaveIcon, TrashIcon } from "@/ui/icons";
import useMiniature from "@/ui/hooks/miniatures/useMiniature";
import useDeleteMiniature from "@/ui/hooks/miniatures/useDeleteMiniature";
import useUpdateMiniature from "@/ui/hooks/miniatures/useUpdateMiniature";
import {
  formatDateInputValue,
  parseDateInputValue,
} from "@/ui/utils/dateInput";
import { imageService } from "@/app/composition/imageService";

export default function MiniatureEditPage() {
  const navigate = useNavigate();

  const { collectionId, miniatureId } = useParams<{
    collectionId: string;
    miniatureId: string;
  }>();

  const {
    miniature,
    loading: miniatureLoading,
    error: miniatureError,
  } = useMiniature(miniatureId);

  const {
    updateMiniature,
    loading: updateLoading,
    error: updateError,
  } = useUpdateMiniature();

  const {
    deleteMiniature,
    loading: deleteLoading,
    error: deleteError,
  } = useDeleteMiniature();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [scale, setScale] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [favorite, setFavorite] = useState(false);
  const [acquired, setAcquired] = useState(true);
  const [acquiredAt, setAcquiredAt] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<Error | null>(null);

  const loading = miniatureLoading || updateLoading || deleteLoading;

  const errorMessage = error ?? miniatureError ?? updateError ?? deleteError;

  useEffect(() => {
    if (!errorMessage) return;

    toast.danger("Erro ao editar miniatura", {
      description:
        typeof errorMessage === "string" ? errorMessage : errorMessage.message,
    });
  }, [errorMessage]);

  function handleImageClick() {
    fileInputRef.current?.click();
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setImage(file);

    const previewUrl = URL.createObjectURL(file);

    setImagePreview(previewUrl);
  }

  useEffect(() => {
    if (!miniature) return;

    setName(miniature.name);
    setDescription(miniature.description ?? "");
    setBrand(miniature.brand);
    setScale(miniature.scale);
    setQuantity(miniature.quantity);
    setFavorite(miniature.favorite);
    setAcquired(miniature.acquired);
    setAcquiredAt(formatDateInputValue(miniature.acquiredAt));

    let objectUrl: string | null = null;

    async function loadImage() {
      const path = miniature!.images[0]?.path;

      if (!path) {
        setImagePreview(null);

        return;
      }

      const url = await imageService.get(path);

      if (url) {
        objectUrl = url;
        setImagePreview(url);
      }
    }

    loadImage();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [miniature]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!miniature) return;

    if (!miniatureId) {
      setError(new Error("Miniature id is required."));

      return;
    }

    try {
      setError(null);

      let newImage;

      if (image) {
        newImage = await imageService.save(image);

        if (miniature.images[0]) {
          await imageService.delete(miniature.images[0].path);
        }
      }

      await updateMiniature({
        id: miniatureId,
        data: {
          name,
          description: description || undefined,
          brand,
          scale,
          quantity: Number.isFinite(quantity) ? quantity : miniature.quantity,
          favorite,
          acquired,
          acquiredAt: parseDateInputValue(acquiredAt),
          ...(newImage && {
            images: [
              {
                id: crypto.randomUUID(),
                path: newImage,
              },
            ],
          }),
        },
      });

      toast.success("Miniatura editada com sucesso.");
      navigate(`/collections/${collectionId}/miniatures/${miniatureId}`);
    } catch (error) {
      const normalizedError =
        error instanceof Error
          ? error
          : new Error("Failed to update miniature.");

      setError(normalizedError);
    }
  }

  async function handleDelete() {
    if (!miniatureId) {
      setError(new Error("Miniature id is required."));

      return;
    }

    try {
      setError(null);

      await deleteMiniature(miniatureId);

      toast.success("Miniatura removida com sucesso.");
      navigate(`/collections/${collectionId}`);
    } catch (error) {
      const normalizedError =
        error instanceof Error
          ? error
          : new Error("Failed to delete miniature.");

      setError(normalizedError);
    }
  }

  return (
    <>
      <PageHeader
        left={
          <Link to={`/collections/${collectionId}/miniatures/${miniatureId}`}>
            <BackIcon />
          </Link>
        }
        right={
          <UserDialogConfirm
            actionConfirm={{
              label: "Remover miniatura",
              onPress: handleDelete,
            }}
            body="Ao remover esta miniatura ela não poderá mais retornar."
            header="Remover miniatura?"
          >
            <Button
              isIconOnly
              aria-label="Excluir miniatura"
              isDisabled={loading}
              type="button"
              variant="ghost"
            >
              <TrashIcon />
            </Button>
          </UserDialogConfirm>
        }
        title="Editar miniatura"
      />

      <main className="mx-auto w-full max-w-4xl pb-28 pt-4 sm:pt-8">
        {miniatureLoading ? (
          <p
            className="rounded-2xl bg-surface p-6 text-center text-muted"
            role="status"
          >
            Carregando miniatura...
          </p>
        ) : errorMessage ? (
          <p
            className="rounded-2xl bg-surface p-6 text-center text-danger"
            role="alert"
          >
            {typeof errorMessage === "string"
              ? errorMessage
              : errorMessage.message}
          </p>
        ) : miniature ? (
          <section className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
            <input
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              type="file"
              onChange={handleImageChange}
            />

            <div className="rounded-3xl bg-surface-secondary p-3 shadow-sm sm:p-5">
              <Card
                className="relative aspect-square w-full cursor-pointer overflow-hidden rounded-2xl"
                onClick={handleImageClick}
              >
                <img
                  alt={image?.name ?? "Preview da miniatura"}
                  className="absolute inset-0 h-full w-full object-cover"
                  src={imagePreview ?? "/no-image-found-360x250.png"}
                />
              </Card>
            </div>

            <div className="min-w-0 flex flex-col gap-4 md:py-4">
              <form
                className="flex w-full flex-col gap-4"
                id="edit-miniature-form"
                onSubmit={handleSubmit}
              >
                <TextField
                  isRequired
                  className="w-full"
                  name="name"
                  type="text"
                  value={name}
                  onChange={setName}
                >
                  <Label>Nome</Label>
                  <Input />
                </TextField>

                <TextField
                  className="w-full"
                  name="description"
                  type="text"
                  value={description}
                  onChange={setDescription}
                >
                  <Label>Descrição</Label>
                  <TextArea />
                </TextField>

                <TextField
                  className="w-full"
                  name="brand"
                  type="text"
                  value={brand}
                  onChange={setBrand}
                >
                  <Label>Marca</Label>
                  <Input />
                </TextField>

                <TextField
                  className="w-full"
                  name="scale"
                  type="text"
                  value={scale}
                  onChange={setScale}
                >
                  <Label>Escala</Label>
                  <Input />
                </TextField>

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
        ) : null}
      </main>

      <Fab
        form="edit-miniature-form"
        icon={<SaveIcon />}
        isDisabled={loading}
        label="Salvar edição"
        type="submit"
      />
    </>
  );
}

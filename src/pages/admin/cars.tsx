import React, { useEffect, useState } from "react";
import Head from "next/head";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableHeader,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { useLanguage } from "@/i18n/LanguageContext";
import { apiFetch } from "@/lib/api";
import { Plus, Pencil, Trash2, Car, Loader2 } from "lucide-react";

export default function AdminCarsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { t, enumLabel, formatCurrency, formatNumber } = useLanguage();
  const [cars, setCars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false); // Tracks file uploading status
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<any>(null);
  const [form, setForm] = useState<any>({
    make: "",
    model: "",
    year: new Date().getFullYear(),
    pricePerDay: "",
    salePrice: "",
    listingType: "RENT",
    condition: "USED",
    status: "AVAILABLE",
    seats: 5,
    transmission: "Automatic",
    fuelType: "Gasoline",
    mileage: "",
    engineSize: "",
    color: "",
    description: "",
    features: "",
    location: "",
    categoryId: "",
    imageUrl: "",
  });

  useEffect(() => {
    if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) {
      router.push("/");
      return;
    }
    loadData();
  }, [user]);

  const loadData = () => {
    const token = localStorage.getItem("token");
    Promise.all([
      apiFetch("/api/cars?take=100", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
      apiFetch("/api/admin/categories", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
    ])
      .then(([carsData, cats]) => {
        setCars(carsData.cars || []);
        setCategories(cats);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file); // Matches file interceptor property configuration

    setUploading(true);
    try {
      const res = await apiFetch("/api/upload/image", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setForm((prev: any) => ({ ...prev, imageUrl: data.url }));
      toast(t("imageUploaded"), "success");
    } catch (err) {
      console.error(err);
      toast(t("imageUploadFailed"), "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) {
      toast(t("waitUpload"), "error");
      return;
    }
    const token = localStorage.getItem("token");
    const url = editingCar ? `/api/cars/${editingCar.id}` : "/api/cars";
    const method = editingCar ? "PUT" : "POST";
    const res = await apiFetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      toast(editingCar ? t("carUpdated") : t("carCreated"), "success");
      setModalOpen(false);
      setEditingCar(null);
      loadData();
    } else toast(t("failedSaveCar"), "error");
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("confirmDeleteCar"))) return;
    const token = localStorage.getItem("token");
    const res = await apiFetch(`/api/cars/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      toast(t("carDeleted"), "success");
      loadData();
    } else toast(t("failedDelete"), "error");
  };

  const openEdit = (car: any) => {
    setEditingCar(car);
    setForm({
      ...car,
      pricePerDay: car.pricePerDay || "",
      salePrice: car.salePrice || "",
      categoryId: car.categoryId || "",
    });
    setModalOpen(true);
  };
  const openCreate = () => {
    setEditingCar(null);
    setForm({
      make: "",
      model: "",
      year: new Date().getFullYear(),
      pricePerDay: "",
      salePrice: "",
      listingType: "RENT",
      condition: "USED",
      status: "AVAILABLE",
      seats: 5,
      transmission: "Automatic",
      fuelType: "Gasoline",
      mileage: "",
      engineSize: "",
      color: "",
      description: "",
      features: "",
      location: "",
      categoryId: "",
      imageUrl: "",
    });
    setModalOpen(true);
  };

  if (!user || (user.role !== "ADMIN" && user.role !== "MANAGER")) return null;

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6">
      <Head>
        <title>{t("manageCars")} — CarMaster Pro</title>
      </Head>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="page-title">{t("manageCars")}</h1>
          <p className="page-subtitle">
            {t("vehiclesCount", { count: formatNumber(cars.length) })}
          </p>
        </div>
        <Button
          onClick={openCreate}
          leftIcon={<Plus size={18} aria-hidden />}
          className="w-full shrink-0 sm:w-auto"
        >
          {t("addCar")}
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          <span className="sr-only">{t("loading")}</span>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl border border-stone-200/80 bg-sand-100"
            />
          ))}
        </div>
      ) : cars.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sand-100 text-petrol-800">
              <Car size={26} aria-hidden />
            </span>
            <p className="max-w-sm text-sm font-medium text-stone-600">
              {t("emptyCars")}
            </p>
            <Button
              onClick={openCreate}
              leftIcon={<Plus size={18} aria-hidden />}
              className="w-full sm:w-auto"
            >
              {t("addCar")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>{t("car")}</TableHeader>
                  <TableHeader>{t("type")}</TableHeader>
                  <TableHeader>{t("status")}</TableHeader>
                  <TableHeader>{t("price")}</TableHeader>
                  <TableHeader align="right">{t("actions")}</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {cars.map((car: any) => (
                  <TableRow key={car.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sand-100">
                          {car.imageUrl ? (
                            <img
                              src={car.imageUrl}
                              alt={`${car.make} ${car.model}`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Car
                              size={16}
                              aria-hidden
                              className="text-stone-400"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">
                            {car.make} {car.model}
                          </p>
                          <p className="text-xs text-stone-500">{car.year}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          car.listingType === "RENT"
                            ? "success"
                            : car.listingType === "SALE"
                              ? "warning"
                              : "info"
                        }
                        size="sm"
                      >
                        {enumLabel(car.listingType)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          car.status === "AVAILABLE" ? "success" : "default"
                        }
                        size="sm"
                      >
                        {enumLabel(car.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {car.pricePerDay ? (
                        <p className="text-sm font-bold text-petrol-800">
                          {formatCurrency(Number(car.pricePerDay))}
                          <span className="font-medium text-stone-500">
                            {t("perDay")}
                          </span>
                        </p>
                      ) : null}
                      {car.salePrice ? (
                        <p className="text-sm font-bold text-copper-700">
                          {formatCurrency(Number(car.salePrice))}
                        </p>
                      ) : null}
                      {!car.pricePerDay && !car.salePrice ? (
                        <p className="text-sm text-stone-400">—</p>
                      ) : null}
                    </TableCell>
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(car)}
                          aria-label={t("editCarAria", {
                            name: `${car.make} ${car.model}`,
                          })}
                          title={t("editCarAria", {
                            name: `${car.make} ${car.model}`,
                          })}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone-600 transition hover:bg-sand-100 hover:text-petrol-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-petrol-700/30"
                        >
                          <Pencil size={16} aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(car.id)}
                          aria-label={t("deleteCarAria", {
                            name: `${car.make} ${car.model}`,
                          })}
                          title={t("deleteCarAria", {
                            name: `${car.make} ${car.model}`,
                          })}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30"
                        >
                          <Trash2 size={16} aria-hidden />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCar ? t("editCar") : t("addCar")}
        size="lg"
      >
        <form
          onSubmit={handleSubmit}
          className="max-h-[70vh] space-y-4 overflow-y-auto pe-2"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("make")}
              value={form.make}
              onChange={(e) => setForm({ ...form, make: e.target.value })}
              required
            />
            <Input
              label={t("model")}
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              required
            />
            <Input
              label={t("year")}
              type="number"
              value={form.year}
              onChange={(e) =>
                setForm({ ...form, year: Number(e.target.value) })
              }
              required
            />

            <div className="flex min-w-0 flex-col gap-1.5">
              <label
                htmlFor="car-image"
                className="text-sm font-medium text-stone-700"
              >
                {t("vehicleImage")}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="car-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="min-h-[44px] w-full min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm text-stone-700 transition file:me-3 file:rounded-md file:border-0 file:bg-sand-100 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-petrol-800 focus:border-petrol-700 focus:outline-none focus:ring-2 focus:ring-petrol-700/20"
                />
                {uploading && (
                  <>
                    <Loader2
                      aria-hidden
                      className="shrink-0 animate-spin text-petrol-700"
                      size={20}
                    />
                    <span className="sr-only">{t("loading")}</span>
                  </>
                )}
              </div>
              {form.imageUrl && (
                <p className="break-all text-xs font-medium text-emerald-700">
                  {t("selectedImage", { path: form.imageUrl })}
                </p>
              )}
            </div>

            <Input
              label={t("rentPriceDay")}
              type="number"
              value={form.pricePerDay}
              onChange={(e) =>
                setForm({ ...form, pricePerDay: e.target.value })
              }
            />
            <Input
              label={t("salePrice")}
              type="number"
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
            />
            <Select
              label={t("listingType")}
              options={[
                { value: "RENT", label: enumLabel("RENT") },
                { value: "SALE", label: enumLabel("SALE") },
                { value: "BOTH", label: enumLabel("BOTH") },
              ]}
              value={form.listingType}
              onChange={(e) =>
                setForm({ ...form, listingType: e.target.value })
              }
            />
            <Select
              label={t("condition")}
              options={[
                { value: "NEW", label: enumLabel("NEW") },
                { value: "USED", label: enumLabel("USED") },
                { value: "CERTIFIED", label: enumLabel("CERTIFIED") },
              ]}
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
            />
            <Select
              label={t("status")}
              options={[
                { value: "AVAILABLE", label: enumLabel("AVAILABLE") },
                { value: "RESERVED", label: enumLabel("RESERVED") },
                { value: "SOLD", label: enumLabel("SOLD") },
                { value: "RENTED", label: enumLabel("RENTED") },
                { value: "MAINTENANCE", label: enumLabel("MAINTENANCE") },
                { value: "UNAVAILABLE", label: enumLabel("UNAVAILABLE") },
              ]}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            />
            <Select
              label={t("category")}
              options={[
                { value: "", label: t("none") },
                ...categories.map((c: any) => ({ value: c.id, label: c.name })),
              ]}
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            />
            <Input
              label={t("seats")}
              type="number"
              value={form.seats}
              onChange={(e) =>
                setForm({ ...form, seats: Number(e.target.value) })
              }
            />
            <Input
              label={t("transmission")}
              value={form.transmission}
              onChange={(e) =>
                setForm({ ...form, transmission: e.target.value })
              }
            />
            <Input
              label={t("fuelType")}
              value={form.fuelType}
              onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
            />
            <Input
              label={t("mileage")}
              value={form.mileage}
              onChange={(e) => setForm({ ...form, mileage: e.target.value })}
            />
            <Input
              label={t("engineSize")}
              value={form.engineSize}
              onChange={(e) => setForm({ ...form, engineSize: e.target.value })}
            />
            <Input
              label={t("color")}
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
            <Input
              label={t("address")}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <Textarea
            label={t("description")}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <Textarea
            label={t("featuresComma")}
            value={form.features}
            onChange={(e) => setForm({ ...form, features: e.target.value })}
          />
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
            <Button
              type="submit"
              className="w-full flex-1 sm:w-auto"
              disabled={uploading}
            >
              {editingCar ? t("update") : t("create")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
              className="w-full sm:w-auto"
            >
              {t("cancel")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

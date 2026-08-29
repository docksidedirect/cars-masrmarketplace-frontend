import React, { useEffect, useState } from "react";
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
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, Car, Search, Loader2 } from "lucide-react";

export default function AdminCarsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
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
      fetch("/api/cars?take=100", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
      fetch("/api/admin/categories", {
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
      const res = await fetch("/api/upload/image", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error("Upload request rejected");

      const data = await res.json();
      setForm((prev: any) => ({ ...prev, imageUrl: data.url }));
      toast("Image uploaded successfully", "success");
    } catch (err) {
      console.error(err);
      toast("Failed to upload image file", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading) {
      toast("Please wait for image upload to complete", "error");
      return;
    }
    const token = localStorage.getItem("token");
    const url = editingCar ? `/api/cars/${editingCar.id}` : "/api/cars";
    const method = editingCar ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      toast(editingCar ? "Car updated" : "Car created", "success");
      setModalOpen(false);
      setEditingCar(null);
      loadData();
    } else toast("Failed to save car", "error");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    const token = localStorage.getItem("token");
    const res = await fetch(`/api/cars/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      toast("Car deleted", "success");
      loadData();
    } else toast("Failed to delete", "error");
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
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Cars</h1>
          <p className="text-gray-500 mt-1">{cars.length} vehicles</p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus size={18} />}>
          Add Car
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 bg-gray-100 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeader>Car</TableHeader>
                    <TableHeader>Type</TableHeader>
                    <TableHeader>Status</TableHeader>
                    <TableHeader>Price</TableHeader>
                    <TableHeader align="right">Actions</TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cars.map((car: any) => (
                    <TableRow key={car.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-9 rounded-lg bg-gray-100 overflow-hidden">
                            {car.imageUrl ? (
                              <img
                                src={car.imageUrl}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Car size={16} className="m-auto text-gray-300" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {car.make} {car.model}
                            </p>
                            <p className="text-xs text-gray-500">{car.year}</p>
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
                          {car.listingType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            car.status === "AVAILABLE" ? "success" : "default"
                          }
                          size="sm"
                        >
                          {car.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {car.pricePerDay && (
                          <p className="text-sm">
                            {formatCurrency(Number(car.pricePerDay))}/day
                          </p>
                        )}
                        {car.salePrice && (
                          <p className="text-sm text-orange-600">
                            {formatCurrency(Number(car.salePrice))}
                          </p>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(car)}
                            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(car.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCar ? "Edit Car" : "Add Car"}
        size="lg"
      >
        <form
          onSubmit={handleSubmit}
          className="space-y-4 max-h-[70vh] overflow-y-auto pr-2"
        >
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Make"
              value={form.make}
              onChange={(e) => setForm({ ...form, make: e.target.value })}
              required
            />
            <Input
              label="Model"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              required
            />
            <Input
              label="Year"
              type="number"
              value={form.year}
              onChange={(e) =>
                setForm({ ...form, year: Number(e.target.value) })
              }
              required
            />

            <div className="flex flex-col space-y-1">
              <label className="text-sm font-medium text-gray-700">
                Vehicle Image File
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full text-sm border rounded-lg px-2 py-1.5 focus:outline-none"
                />
                {uploading && (
                  <Loader2 className="animate-spin text-blue-500" size={20} />
                )}
              </div>
              {form.imageUrl && (
                <p className="text-xs text-green-600 truncate">
                  Selected path verified: {form.imageUrl}
                </p>
              )}
            </div>

            <Input
              label="Rent Price/Day"
              type="number"
              value={form.pricePerDay}
              onChange={(e) =>
                setForm({ ...form, pricePerDay: e.target.value })
              }
            />
            <Input
              label="Sale Price"
              type="number"
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
            />
            <Select
              label="Listing Type"
              options={[
                { value: "RENT", label: "Rent" },
                { value: "SALE", label: "Sale" },
                { value: "BOTH", label: "Both" },
              ]}
              value={form.listingType}
              onChange={(e) =>
                setForm({ ...form, listingType: e.target.value })
              }
            />
            <Select
              label="Condition"
              options={[
                { value: "NEW", label: "New" },
                { value: "USED", label: "Used" },
                { value: "CERTIFIED", label: "Certified" },
              ]}
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
            />
            <Select
              label="Status"
              options={[
                { value: "AVAILABLE", label: "Available" },
                { value: "RESERVED", label: "Reserved" },
                { value: "SOLD", label: "Sold" },
                { value: "RENTED", label: "Rented" },
                { value: "MAINTENANCE", label: "Maintenance" },
                { value: "UNAVAILABLE", label: "Unavailable" },
              ]}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            />
            <Select
              label="Category"
              options={[
                { value: "", label: "None" },
                ...categories.map((c: any) => ({ value: c.id, label: c.name })),
              ]}
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            />
            <Input
              label="Seats"
              type="number"
              value={form.seats}
              onChange={(e) =>
                setForm({ ...form, seats: Number(e.target.value) })
              }
            />
            <Input
              label="Transmission"
              value={form.transmission}
              onChange={(e) =>
                setForm({ ...form, transmission: e.target.value })
              }
            />
            <Input
              label="Fuel Type"
              value={form.fuelType}
              onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
            />
            <Input
              label="Mileage"
              value={form.mileage}
              onChange={(e) => setForm({ ...form, mileage: e.target.value })}
            />
            <Input
              label="Engine Size"
              value={form.engineSize}
              onChange={(e) => setForm({ ...form, engineSize: e.target.value })}
            />
            <Input
              label="Color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <Textarea
            label="Features (comma separated)"
            value={form.features}
            onChange={(e) => setForm({ ...form, features: e.target.value })}
          />
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1" disabled={uploading}>
              {editingCar ? "Update" : "Create"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PaypalButton } from "@/components/paypal-button";
import { InquiryForm } from "@/components/inquiry-form";
import { Tabs, TabList, TabTrigger, TabContent } from "@/components/ui/tabs";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Calendar,
  Users,
  Gauge,
  Fuel,
  ArrowLeft,
  Shield,
  Clock,
  MapPin,
  Check,
  Tag,
  DollarSign,
} from "lucide-react";

function ImageFallback() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50">
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
      <span className="text-sm mt-2">No image available</span>
    </div>
  );
}

function CarImageGallery({
  images,
  alt,
}: {
  images: { url: string; isPrimary?: boolean }[];
  alt: string;
}) {
  const [active, setActive] = useState(0);
  const allImages = images.length > 0 ? images : [];

  if (allImages.length === 0) {
    return (
      <div className="aspect-[16/10] rounded-2xl overflow-hidden">
        <ImageFallback />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100">
        <img
          src={allImages[active].url}
          alt={alt}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = "none";
            const parent = target.parentElement;
            if (parent)
              parent.innerHTML =
                '<div class="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span class="text-sm mt-2">No image available</span></div>';
          }}
        />
      </div>
      {allImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {allImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${active === i ? "border-[var(--tenant-color)]" : "border-transparent"}`}
            >
              <img
                src={img.url}
                alt=""
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CarDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [car, setCar] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bookingStep, setBookingStep] = useState<"select" | "pay">("select");
  const [buyStep, setBuyStep] = useState<"details" | "pay">("details");
  const [totalDays, setTotalDays] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/cars/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setCar(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (startDate && endDate && car?.pricePerDay) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.max(
        1,
        Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)),
      );
      setTotalDays(days);
      setTotalPrice(days * Number(car.pricePerDay));
    }
  }, [startDate, endDate, car]);

  const handleRentProceed = () => {
    if (!startDate || !endDate) return;
    if (!user) {
      router.push("/login");
      return;
    }
    setBookingStep("pay");
  };

  const handleBuyProceed = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setBuyStep("pay");
  };

  const handleRentSuccess = async (details: any) => {
    await fetch("/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        carId: car.id,
        startDate,
        endDate,
        totalPrice,
        paypalOrderId: details.id,
      }),
    });
    router.push("/dashboard");
  };

  const handleBuySuccess = async (details: any) => {
    await fetch("/api/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        carId: car.id,
        type: "SALE",
        amount: Number(car.salePrice),
        paypalOrderId: details.id,
      }),
    });
    router.push("/dashboard");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-[var(--tenant-color)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">Car not found.</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/cars")}
        >
          Browse Cars
        </Button>
      </div>
    );
  }

  const isRent = car.listingType === "RENT" || car.listingType === "BOTH";
  const isSale = car.listingType === "SALE" || car.listingType === "BOTH";
  const features = car.features
    ? car.features.split(",").map((f: string) => f.trim())
    : [];
  const galleryImages =
    car.images?.length > 0
      ? car.images
      : car.imageUrl
        ? [{ url: car.imageUrl, isPrimary: true }]
        : [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <button
        onClick={() => router.push("/cars")}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft size={16} /> Back to all cars
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-3 space-y-6">
          <CarImageGallery
            images={galleryImages}
            alt={`${car.make} ${car.model}`}
          />

          <div className="flex gap-2 flex-wrap">
            {isRent && (
              <Badge variant="success" size="md">
                <Calendar size={12} className="mr-1" /> Available for Rent
              </Badge>
            )}
            {isSale && (
              <Badge variant="warning" size="md">
                <Tag size={12} className="mr-1" /> Available for Purchase
              </Badge>
            )}
            <Badge variant="info" size="md">
              {car.condition}
            </Badge>
            <Badge variant="outline" size="md">
              {car.year}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              {
                icon: Users,
                label: `${car.seats || 5} Seats`,
                sub: "Passengers",
              },
              {
                icon: Gauge,
                label: car.transmission || "Auto",
                sub: "Transmission",
              },
              {
                icon: Fuel,
                label: car.fuelType || "Gasoline",
                sub: "Fuel Type",
              },
            ].map((s) => (
              <div
                key={s.label}
                className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center"
              >
                <s.icon size={20} className="mx-auto mb-2 text-gray-400" />
                <p className="font-semibold text-gray-900 text-sm">{s.label}</p>
                <p className="text-xs text-gray-500">{s.sub}</p>
              </div>
            ))}
          </div>

          <Tabs defaultValue="overview">
            <TabList>
              <TabTrigger value="overview">Overview</TabTrigger>
              <TabTrigger value="features">Features</TabTrigger>
              <TabTrigger value="inquiry">Inquiry</TabTrigger>
            </TabList>

            <TabContent value="overview">
              <div className="space-y-4 pt-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  About this car
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  {car.description}
                </p>
                {car.location && (
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <MapPin size={14} /> {car.location}
                  </p>
                )}
                {car.mileage && (
                  <p className="text-sm text-gray-500">
                    Mileage: {car.mileage}
                  </p>
                )}
                {car.engineSize && (
                  <p className="text-sm text-gray-500">
                    Engine: {car.engineSize}
                  </p>
                )}
                {car.color && (
                  <p className="text-sm text-gray-500">Color: {car.color}</p>
                )}
                {car.vin && (
                  <p className="text-sm text-gray-500">VIN: {car.vin}</p>
                )}
              </div>
            </TabContent>

            <TabContent value="features">
              <div className="pt-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Features &amp; Options
                </h2>
                {features.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {features.map((f: string, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 p-3 rounded-xl bg-gray-50"
                      >
                        <Check
                          size={16}
                          className="text-[var(--tenant-color)] flex-shrink-0"
                        />
                        <span className="text-sm text-gray-700">{f}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No features listed.</p>
                )}
              </div>
            </TabContent>

            <TabContent value="inquiry">
              <div className="pt-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Send an Inquiry
                </h2>
                <InquiryForm carId={car.id} />
              </div>
            </TabContent>
          </Tabs>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-2">
          <div className="sticky top-8 space-y-4">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 space-y-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {car.make} {car.model}
                  </h1>
                  <p className="text-sm text-gray-500">
                    {car.year} &middot; {car.mileage || "Low mileage"} &middot;{" "}
                    {car.condition}
                  </p>
                </div>

                {/* Rent Section */}
                {isRent && car.pricePerDay && (
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                    <div className="flex items-baseline gap-1">
                      <Calendar size={18} className="text-blue-600" />
                      <span className="text-2xl font-bold text-blue-600">
                        {formatCurrency(Number(car.pricePerDay))}
                      </span>
                      <span className="text-gray-500 text-sm">/day</span>
                    </div>
                    {bookingStep === "select" ? (
                      <div className="space-y-3 mt-3">
                        <Input
                          label="Pick-up Date"
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          min={new Date().toISOString().split("T")[0]}
                        />
                        <Input
                          label="Drop-off Date"
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          min={
                            startDate || new Date().toISOString().split("T")[0]
                          }
                        />
                        {totalDays > 0 && (
                          <div className="p-3 rounded-lg bg-white space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">
                                {formatCurrency(Number(car.pricePerDay))} x{" "}
                                {totalDays} days
                              </span>
                              <span className="font-medium">
                                {formatCurrency(
                                  Number(car.pricePerDay) * totalDays,
                                )}
                              </span>
                            </div>
                            <div className="flex justify-between text-lg font-bold pt-1 border-t border-gray-100">
                              <span>Total</span>
                              <span className="text-blue-600">
                                {formatCurrency(totalPrice)}
                              </span>
                            </div>
                          </div>
                        )}
                        <Button
                          className="w-full"
                          onClick={handleRentProceed}
                          disabled={!startDate || !endDate}
                        >
                          {user ? "Rent Now" : "Login to Rent"}
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3 mt-3">
                        <div className="p-3 rounded-lg bg-white text-sm space-y-1">
                          <p className="text-gray-600">
                            {car.make} {car.model}
                          </p>
                          <p className="text-gray-600">
                            {formatDate(startDate)} &ndash;{" "}
                            {formatDate(endDate)}
                          </p>
                          <p className="text-xl font-bold text-blue-600">
                            {formatCurrency(totalPrice)}
                          </p>
                        </div>
                        <PaypalButton
                          amount={totalPrice.toFixed(2)}
                          onSuccess={handleRentSuccess}
                        />
                        <Button
                          variant="ghost"
                          className="w-full"
                          onClick={() => setBookingStep("select")}
                        >
                          Back
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Buy Section */}
                {isSale && car.salePrice && (
                  <div className="p-4 rounded-xl bg-orange-50 border border-orange-100">
                    <div className="flex items-baseline gap-1">
                      <Tag size={18} className="text-orange-600" />
                      <span className="text-2xl font-bold text-orange-600">
                        {formatCurrency(Number(car.salePrice))}
                      </span>
                      <span className="text-gray-500 text-sm">purchase</span>
                    </div>
                    {buyStep === "details" ? (
                      <div className="mt-3 space-y-3">
                        <div className="p-3 rounded-lg bg-white text-sm space-y-1">
                          <p className="text-gray-600">
                            {car.make} {car.model} ({car.year})
                          </p>
                          <p className="text-gray-600">
                            {car.condition} &middot; {car.mileage || "N/A"}
                          </p>
                          <p className="text-xl font-bold text-orange-600">
                            {formatCurrency(Number(car.salePrice))}
                          </p>
                        </div>
                        <Button
                          className="w-full bg-orange-500 hover:bg-orange-600"
                          onClick={handleBuyProceed}
                        >
                          {user ? "Buy Now" : "Login to Buy"}
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-3">
                        <div className="p-3 rounded-lg bg-white text-sm space-y-1">
                          <p className="text-gray-600">
                            {car.make} {car.model}
                          </p>
                          <p className="text-xl font-bold text-orange-600">
                            {formatCurrency(Number(car.salePrice))}
                          </p>
                        </div>
                        <PaypalButton
                          amount={Number(car.salePrice).toFixed(2)}
                          onSuccess={handleBuySuccess}
                        />
                        <Button
                          variant="ghost"
                          className="w-full"
                          onClick={() => setBuyStep("details")}
                        >
                          Back
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Shield size={12} /> Insurance Included
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> 24/7 Support
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={12} /> Free Pickup
                  </span>
                  <span className="flex items-center gap-1">
                    <Check size={12} /> Inspected
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

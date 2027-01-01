"use client";
import { useState } from "react";
import { Package, Plus, Pencil, Trash2, X, Save, Search } from "lucide-react";
import StoreView from "@/components/ui/StoreView";
export default function Products() {
  const [item, setItem] = useState(null);
  const [query, setQuery] = useState("");
  return (
    <StoreView
      title="Manage Products"
      subtitle="Add, edit, or remove products"
      icon={Package}
      back
      actions={() => (
        <div className="flex items-center gap-3 flex-wrap">
          <label className="relative">
            <Search size={16} className="absolute top-3 left-3" />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search products"
              className="w-44 pl-9 pr-2 py-2 rounded-lg bg-white/15 placeholder:text-indigo-100"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            className="header-action"
            onClick={() => setItem({ isActive: true })}
          >
            <Plus size={20} />
            Add Product
          </button>
        </div>
      )}
      url="/api/dashboard/products"
    >
      {(products, mutate, busy, error) => {
        async function save(e) {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const data = {
            ...Object.fromEntries(form),
            stock: Number(form.get("stock")),
            price: Number(form.get("price")),
            isActive: form.has("isActive"),
          };
          if (
            await mutate(
              "/api/products" + (item._id ? "/" + item._id : ""),
              item._id ? "PUT" : "POST",
              data,
            )
          )
            setItem(null);
        }
        const filtered = products.filter((p) =>
          p.title.toLowerCase().includes(query.toLowerCase()),
        );
        return (
          <>
            {!filtered.length ? (
              <div className="panel text-center py-16">
                <Package size={64} className="mx-auto text-gray-300 mb-4" />
                <h2 className="text-xl font-semibold mb-4">
                  {query ? "No products found" : "No Products yet"}
                </h2>
                <button
                  className="store-button"
                  onClick={() => setItem({ isActive: true })}
                >
                  <Plus size={18} />
                  Add Product
                </button>
              </div>
            ) : (
              <div className="panel p-0 overflow-x-auto">
                <table className="admin-table min-w-[800px]">
                  <thead>
                    <tr>
                      {[
                        "Product",
                        "Category",
                        "Price",
                        "Stock",
                        "Status",
                        "Actions",
                      ].map((h) => (
                        <th
                          key={h}
                          className={h === "Actions" ? "text-right" : ""}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <div className="flex w-max gap-3 items-center font-medium">
                            <img
                              className="size-12 shrink-0 rounded-lg object-cover"
                              src={p.imageUrl}
                              alt=""
                            />
                            {p.title}
                          </div>
                        </td>
                        <td className="text-gray-500 dark:text-gray-300">
                          {p.category}
                        </td>
                        <td>
                          {p.currency} {p.price.toFixed(2)}
                        </td>
                        <td>{p.stock}</td>
                        <td>
                          <span
                            className={
                              "rounded-full px-2 py-1 text-xs " +
                              (p.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-700")
                            }
                          >
                            {p.isActive ? "Active" : "Hidden"}
                          </span>
                        </td>
                        <td>
                          <div className="flex justify-end gap-2 text-gray-500 dark:text-gray-300">
                            <button
                              title="Edit"
                              aria-label={"Edit " + p.title}
                              className="p-2 hover:text-indigo-600"
                              onClick={() => setItem(p)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              title="Delete"
                              aria-label={"Delete " + p.title}
                              className="p-2 hover:text-red-600"
                              disabled={busy}
                              onClick={() =>
                                confirm("Delete " + p.title + "?") &&
                                mutate("/api/products/" + p._id, "DELETE")
                              }
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {item && (
              <dialog
                ref={(node) => {
                  if (node && !node.open) node.showModal();
                }}
                onCancel={() => setItem(null)}
                aria-label="Product editor"
                className="m-auto rounded-2xl w-[calc(100%-2rem)] max-w-lg backdrop:bg-black/50 text-gray-900 dark:text-white"
              >
                <form
                  aria-label="Product editor"
                  className="panel p-0 w-full max-h-[90vh] overflow-y-auto"
                  onSubmit={save}
                >
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between">
                    <h2 className="text-xl font-bold">
                      {item._id ? "Edit" : "Add"} Product
                    </h2>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => setItem(null)}
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <div className="p-6 space-y-4 text-sm">
                    {" "}
                    <label className="block">
                      Title
                      <input
                        required
                        className="field"
                        name="title"
                        defaultValue={item.title}
                      />
                    </label>
                    <label className="block">
                      Description
                      <textarea
                        rows={3}
                        required
                        className="field"
                        name="description"
                        defaultValue={item.description}
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <label>
                        Price
                        <input
                          required
                          className="field"
                          name="price"
                          type="number"
                          step=".01"
                          min=".5"
                          defaultValue={item.price}
                        />
                      </label>
                      <label>
                        Currency
                        <select name="currency" className="field">
                          <option>USD</option>
                        </select>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {" "}
                      <label className="block">
                        Category
                        <input
                          className="field"
                          required
                          name="category"
                          defaultValue={item.category}
                        />
                      </label>
                      <label>
                        Stock
                        <input
                          required
                          className="field"
                          name="stock"
                          type="number"
                          min="0"
                          defaultValue={item.stock}
                        />
                      </label>
                    </div>{" "}
                    <label className="block">
                      Image URL
                      <input
                        className="field"
                        required
                        pattern="https://.+|/[^/].*"
                        name="imageUrl"
                        placeholder="/products/laptop.jpg"
                        defaultValue={item.imageUrl}
                      />
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        defaultChecked={item.isActive}
                        name="isActive"
                      />{" "}
                      Active
                    </label>
                    {error && <p role="alert">{error}</p>}
                    <div className="grid grid-cols-2 gap-3 pt-4 text-base">
                      <button
                        className="rounded-lg border border-gray-300"
                        type="button"
                        onClick={() => setItem(null)}
                      >
                        Cancel
                      </button>
                      <button
                        className="store-button py-2 rounded-lg"
                        disabled={busy}
                      >
                        <Save size={18} />
                        {item._id ? "Update" : "Create"}
                      </button>
                    </div>
                  </div>
                </form>
              </dialog>
            )}
          </>
        );
      }}
    </StoreView>
  );
}

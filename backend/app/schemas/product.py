from pydantic import BaseModel, ConfigDict, Field


class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    brand: str = Field(min_length=1, max_length=120)
    concentration: str = Field(min_length=1, max_length=40)
    description: str = Field(default="")
    top_notes: str = Field(default="", max_length=500)
    heart_notes: str = Field(default="", max_length=500)
    base_notes: str = Field(default="", max_length=500)
    price: float = Field(gt=0)
    stock_quantity: int = Field(default=0, ge=0)
    image_url: str | None = Field(default=None, max_length=500)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    """Partial update — every field optional."""

    name: str | None = Field(default=None, min_length=1, max_length=255)
    brand: str | None = Field(default=None, min_length=1, max_length=120)
    concentration: str | None = Field(default=None, min_length=1, max_length=40)
    description: str | None = None
    top_notes: str | None = Field(default=None, max_length=500)
    heart_notes: str | None = Field(default=None, max_length=500)
    base_notes: str | None = Field(default=None, max_length=500)
    price: float | None = Field(default=None, gt=0)
    stock_quantity: int | None = Field(default=None, ge=0)
    image_url: str | None = Field(default=None, max_length=500)


class ProductRead(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


class ProductPage(BaseModel):
    """Paginated response for the catalog endpoint."""

    items: list[ProductRead]
    total: int
    limit: int
    offset: int

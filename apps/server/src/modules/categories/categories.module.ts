import { Controller, Get, Module, Param, Query } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { CATEGORY_PATH, CATEGORY_TREE_MAX_DEPTH } from "@mindclash/shared";
import { DatabaseModule } from "../../database/database.module.js";
import { Envelope } from "../../common/envelope.js";
import {
  categorySchema,
  CommonErrors,
  responseSchema,
} from "../../common/openapi.js";
import { CategoriesService } from "./categories.service.js";
import {
  CategoryIdDto,
  CategoryQueryDocs,
  CategoryTreeDto,
  ChildCategoriesDto,
  ListCategoriesDto,
  NoQueryDto,
} from "./category.dto.js";

@ApiTags("Kategorien")
@CommonErrors(400, 429, 500, 503, 504)
@Controller(CATEGORY_PATH)
class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  @Envelope("page")
  @ApiOperation({ summary: "Aktive Kategorien paginiert filtern" })
  @CategoryQueryDocs()
  @ApiOkResponse({
    schema: responseSchema({ type: "array", items: categorySchema }, true),
  })
  list(@Query() query: ListCategoriesDto) {
    return this.categories.list(query);
  }

  @Get("tree")
  @Envelope()
  @ApiOperation({ summary: "Aktiver Kategoriebaum, maximale Tiefe 8" })
  @ApiQuery({
    name: "depth",
    required: false,
    schema: {
      type: "integer",
      minimum: 1,
      maximum: CATEGORY_TREE_MAX_DEPTH,
      default: CATEGORY_TREE_MAX_DEPTH,
    },
  })
  @ApiOkResponse({
    schema: responseSchema({
      type: "array",
      items: { $ref: "#/components/schemas/CategoryNode" },
    }),
  })
  tree(@Query() query: CategoryTreeDto) {
    return this.categories.tree(query.depth);
  }

  @Get(":id")
  @Envelope()
  @ApiOperation({ summary: "Eine aktive Kategorie per UUID laden" })
  @ApiParam({ name: "id", schema: { type: "string", format: "uuid" } })
  @CommonErrors(404)
  @ApiOkResponse({ schema: responseSchema(categorySchema) })
  detail(@Param() params: CategoryIdDto, @Query() query: NoQueryDto) {
    void query;
    return this.categories.detail(params.id);
  }

  @Get(":id/children")
  @Envelope("page")
  @ApiOperation({ summary: "Direkte aktive Kinder einer Kategorie laden" })
  @ApiParam({ name: "id", schema: { type: "string", format: "uuid" } })
  @CategoryQueryDocs(true)
  @CommonErrors(404)
  @ApiOkResponse({
    schema: responseSchema({ type: "array", items: categorySchema }, true),
  })
  children(@Param() params: CategoryIdDto, @Query() query: ChildCategoriesDto) {
    return this.categories.children(params.id, query);
  }
}

@Module({
  imports: [DatabaseModule],
  providers: [CategoriesService],
  controllers: [CategoriesController],
})
export class CategoriesModule {}

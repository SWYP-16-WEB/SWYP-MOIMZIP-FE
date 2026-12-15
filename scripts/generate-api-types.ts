import { join } from 'path';
import prettier from 'prettier';
import { generateApi } from 'swagger-typescript-api';

const ROOT_DIR = process.cwd();
const OUTPUT_DIR = join(ROOT_DIR, 'src/shared/api/generated');
const FILE_NAME = 'apiTypes.ts';

const HEADER_COMMENT = [
  '/**',
  ' * ⚠️ 자동 생성된 파일입니다. 직접 수정하지 말고 `pnpm generate:api`로 다시 만듭니다.',
  ' * 서버 OpenAPI 문서의 계약을 그대로 옮긴 것으로, null 여부는 표시되지 않습니다.',
  ' * 화면에서 쓰는 도메인 타입은 entities/<도메인>/model에서 API 명세 기준(`| null`)으로 다시 정의합니다.',
  ' */',
].join('\n');

const loadEnv = () => {
  try {
    process.loadEnvFile(join(ROOT_DIR, '.env.local'));
  } catch {
    // .env.local이 없으면 환경변수만 사용한다. (CI 등)
  }
};

const main = async () => {
  loadEnv();
  const backendUrl = process.env.BACKEND_URL?.replace(/\/$/, '');
  const url = process.env.API_DOCS_URL ?? (backendUrl ? `${backendUrl}/v3/api-docs` : undefined);

  if (!url) {
    throw new Error('.env.local에 BACKEND_URL을 설정하거나 API_DOCS_URL을 넘겨주세요.');
  }

  const { files } = await generateApi({
    url,
    output: false,
    fileName: FILE_NAME,
    generateClient: false,
    generateUnionEnums: true,
    extractRequestBody: true,
    extractResponseBody: true,
    sortTypes: true,
    silent: true,
  });

  const prettierConfig = await prettier.resolveConfig(join(OUTPUT_DIR, FILE_NAME));
  const { mkdir, writeFile } = await import('fs/promises');
  await mkdir(OUTPUT_DIR, { recursive: true });

  for (const file of files) {
    const filePath = join(OUTPUT_DIR, `${file.fileName}${file.fileExtension}`);
    // 본문이 없는 응답(204 등)은 생성기가 any로 만들므로 void로 바꾼다.
    const fileContent = file.fileContent.replace(/^(export type \w+Data) = any;$/gm, '$1 = void;');
    const content = await prettier.format(`${HEADER_COMMENT}\n\n${fileContent}`, {
      ...prettierConfig,
      filepath: filePath,
    });
    await writeFile(filePath, content);
    console.log(`생성: ${filePath.replace(`${ROOT_DIR}/`, '')}`);
  }
};

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

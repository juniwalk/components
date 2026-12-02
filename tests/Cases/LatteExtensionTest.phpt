<?php declare(strict_types=1);

/**
 * @copyright Martin Procházka (c) 2025
 * @license   MIT License
 */

namespace JuniWalk\Tests\Cases;

require __DIR__ . '/../bootstrap.php';

use JuniWalk\Components\LatteExtension;
use Nette\Http\UrlScript;
use Nette\Localization\Translator;
use Nette\Routing\Router;
use Latte\ContentType;
use Latte\Runtime\FilterInfo;
use Nette\Application\LinkGenerator;
use Nette\Http\IRequest;
use Tester\Assert;
use Tester\TestCase;
use UnexpectedValueException;

class LatteExtensionTest extends TestCase
{
	private function createExtension(): LatteExtension
	{
		$translator = new class implements Translator
		{
			public function translate(string|\Stringable $message, mixed ...$parameters): string|\Stringable
			{
				return (string) $message;
			}
		};
		$router = new class implements Router
		{
			public function match(IRequest $httpRequest): ?array
			{
				return null;
			}

			public function constructUrl(array $params, UrlScript $refUrl): ?string
			{
				return null;
			}
		};

		return new LatteExtension($translator, new LinkGenerator($router, new UrlScript('https://example.test/')));
	}


	public function testFiltersFormatValuesAndMarkHtmlOutput(): void
	{
		$filters = $this->createExtension()->getFilters();

		Assert::same(1234.5, $filters['numeric'](new FilterInfo, '1,234.5'));
		Assert::same("{\n    \"name\": \"Ada\"\n}", $filters['prettyJson'](['name' => 'Ada']));

		$info = new FilterInfo;
		$markdown = $filters['markdown']($info, '**Hello**');

		Assert::same(ContentType::Html, $info->contentType);
		Assert::contains('<strong>Hello</strong>', (string) $markdown);
	}


	public function testInvalidCurrencyIsReported(): void
	{
		$filters = $this->createExtension()->getFilters();

		Assert::exception(
			fn() => $filters['money'](new FilterInfo, 10, 'invalid-currency'),
			UnexpectedValueException::class,
			'Currency has to be instance of ' . \JuniWalk\Utils\Enums\Interfaces\Currency::class,
		);
	}
}

(new LatteExtensionTest)->run();

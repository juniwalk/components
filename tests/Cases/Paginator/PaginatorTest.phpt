<?php declare(strict_types=1);

/**
 * @copyright Martin Procházka (c) 2025
 * @license   MIT License
 */

namespace JuniWalk\Tests\Cases\Paginator;

require __DIR__ . '/../../bootstrap.php';

use BadFunctionCallException;
use JuniWalk\Components\Paginator\Paginator;
use Nette\Localization\Translator;
use Tester\Assert;
use Tester\TestCase;

class PaginatorTest extends TestCase
{
	private function createPaginator(): Paginator
	{
		$translator = new class implements Translator
		{
			public function translate(string|\Stringable $message, mixed ...$parameters): string|\Stringable
			{
				return (string) $message;
			}
		};

		return new Paginator(2, 20, $translator);
	}


	public function testPageChangesNotifyListenersWithCurrentState(): void
	{
		$paginator = $this->createPaginator();
		$changes = [];
		$paginator->onChange[] = function(int $page, int $perPage) use (&$changes): void {
			$changes[] = [$page, $perPage];
		};

		$paginator->handlePage(4);
		$paginator->handlePerPage(50);

		Assert::same([[4, 20], [1, 50]], $changes);
	}


	public function testIterationRequiresQueryAndCountDefaultsToZero(): void
	{
		$paginator = $this->createPaginator();

		Assert::same(0, count($paginator));
		Assert::exception(
			fn() => $paginator->getIterator(),
			BadFunctionCallException::class,
			'Call ' . Paginator::class . '::setQuery first to be able to access iterator.',
		);
	}
}

(new PaginatorTest)->run();

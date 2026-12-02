<?php declare(strict_types=1);

/**
 * @copyright Martin Procházka (c) 2025
 * @license   MIT License
 */

namespace JuniWalk\Tests\Cases\Enums;

require __DIR__ . '/../../bootstrap.php';

use JuniWalk\Components\Enums\Theme;
use Tester\Assert;
use Tester\TestCase;

class ThemeTest extends TestCase
{
	public function testThemeLabelsAndIcons(): void
	{
		Assert::same('enum.theme.auto', Theme::Auto->label());
		Assert::same('enum.theme.dark', Theme::Dark->label());
		Assert::same('enum.theme.light', Theme::Light->label());

		Assert::same('fa-circle-half-stroke', Theme::Auto->icon());
		Assert::same('fa-moon', Theme::Dark->icon());
		Assert::same('fa-sun', Theme::Light->icon());
	}
}

(new ThemeTest)->run();

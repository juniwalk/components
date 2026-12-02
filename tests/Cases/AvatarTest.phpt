<?php declare(strict_types=1);

/**
 * @copyright Martin Procházka (c) 2025
 * @license   MIT License
 */

namespace JuniWalk\Tests\Cases;

require __DIR__ . '/../bootstrap.php';

use JuniWalk\Components\Avatar;
use JuniWalk\Utils\Enums\Color;
use Nette\Utils\ImageType;
use Tester\Assert;
use Tester\TestCase;

class AvatarTest extends TestCase
{
	public function testGeneratedBackgroundIsDeterministic(): void
	{
		$first = new Avatar(32);
		$first->create('John Doe');

		$second = new Avatar(32);
		$second->create('John Doe');

		$other = new Avatar(32);
		$other->create('Jane Doe');

		Assert::same($first->toString(ImageType::PNG), $second->toString(ImageType::PNG));
		Assert::notSame($first->toString(ImageType::PNG), $other->toString(ImageType::PNG));
	}


	public function testBackgroundCanBeSetFromColorEnum(): void
	{
		$avatar = new Avatar(8);
		$avatar->setBackground(Color::Light);
		$avatar->create('');

		$image = imagecreatefromstring($avatar->toString(ImageType::PNG));
		Assert::true($image !== false);
		Assert::same([248, 249, 250], [
			($pixel = imagecolorat($image, 0, 0)) >> 16 & 0xff,
			$pixel >> 8 & 0xff,
			$pixel & 0xff,
		]);
	}


	public function testSizeMustBePositive(): void
	{
		Assert::exception(
			fn() => new Avatar(0),
			\Exception::class,
		);
	}
}

(new AvatarTest)->run();

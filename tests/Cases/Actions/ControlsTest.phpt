<?php declare(strict_types=1);

/**
 * @copyright Martin Procházka (c) 2025
 * @license   MIT License
 */

namespace JuniWalk\Tests\Cases\Actions;

require __DIR__ . '/../../bootstrap.php';

use JuniWalk\Components\Actions\Controls\Button;
use JuniWalk\Components\Actions\Controls\Divider;
use JuniWalk\Components\Actions\Controls\Dropdown;
use JuniWalk\Components\Actions\Controls\Group;
use JuniWalk\Utils\Html;
use Nette\InvalidStateException;
use Tester\Assert;
use Tester\TestCase;

class ControlsTest extends TestCase
{
	public function testButtonCreatesConfiguredLink(): void
	{
		$button = (new Button('Save changes', 'Save'))
			->setLink('/save')
			->setTitle('Save this item')
			->addClass('btn-primary')
			->addAttributes(['data-action' => 'save']);

		$html = $button->create();

		Assert::same('a', $html->getName());
		Assert::same('/save', $html->getAttribute('href'));
		Assert::same('Save this item', $html->getAttribute('title'));
		Assert::true(isset($html->getAttribute('class')['btn-primary']));
		Assert::same('save', $html->getAttribute('data-action'));
		Assert::contains('Save', $html->getHtml());
	}


	public function testGroupComposesActionsAndLooksThemUpByName(): void
	{
		$group = new Group('Toolbar');
		$button = $group->addButton('save', 'Save');
		$button->setLink('/save');

		Assert::same($button, $group->findAction('save'));
		Assert::same($button, $group->getAction('save'));
		Assert::type(Html::class, $group->create());
		Assert::contains('href="/save"', $group->create()->render());

		Assert::same($button, $group->removeAction('save'));
		Assert::null($group->findAction('save'));
	}


	public function testGroupRejectsDividerAndDropdownRejectsNestedGroup(): void
	{
		Assert::exception(
			fn() => (new Group('Toolbar'))->addDivider(),
			InvalidStateException::class,
		);

		Assert::exception(
			fn() => (new Dropdown('Menu'))->addGroup('Nested'),
			InvalidStateException::class,
		);
	}


	public function testDropdownRendersMenuItemsAndDivider(): void
	{
		$dropdown = new Dropdown('Menu', 'More');
		$button = $dropdown->addButton('download', 'Download');
		$button->setLink('/download')->addClass('active');

		$html = $dropdown->create()->render();

		Assert::contains('data-bs-toggle="dropdown"', $html);
		Assert::contains('dropdown-item active', $html);
		Assert::contains('href="/download"', $html);
		Assert::contains('Download', $html);

		$divider = (new Divider('separator'))->create();
		Assert::same('div', $divider->getName());
		Assert::same('dropdown-divider', $divider->getAttribute('class'));
	}
}

(new ControlsTest)->run();

import { act, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { photo, writeText } from './support/forms';
import { openPage } from './support/render';
import {
  anna,
  apiError,
  article,
  fullArticle,
  pageOf,
  server,
  signedIn,
  watchForm,
} from './support/server';

const text = 'Breathe in. '.repeat(10).trim();
const html = `<p><strong>${text}</strong></p>`;
const today = new Date().toLocaleDateString('sv-SE');

async function fill(user: UserEvent) {
  await user.type(await screen.findByLabelText('Title'), 'My title');
  writeText(html);
  await user.upload(screen.getByLabelText('Choose a photo'), photo());
}

const publish = () => screen.getByRole('button', { name: 'Publish Article' });

describe('Створення статті', () => {
  beforeEach(() => {
    signedIn();
    server.use(
      http.get('/api/articles/article-1', () =>
        HttpResponse.json(fullArticle(1)),
      ),
      http.get('/api/articles/article-1/recommended', () =>
        HttpResponse.json([]),
      ),
    );
  });

  it('публікує статтю із сьогоднішньою датою і відкриває її', async () => {
    server.use(
      http.post('/api/articles', () =>
        HttpResponse.json(fullArticle(1), { status: 201 }),
      ),
    );
    const { user, path } = openPage('/create');
    await fill(user);
    const sent = watchForm();

    await user.click(publish());

    await waitFor(() => expect(path()).toBe('/articles/article-1'));
    expect(await screen.findByText('Article published')).toBeInTheDocument();
    const form = sent();
    expect(form.get('title')).toBe('My title');
    expect(form.get('text')).toBe(html);
    expect(form.get('publishedOn')).toBe(today);
    expect(form.get('photo')).toBeInstanceOf(File);
  });

  it('не відправляє порожню форму і пояснює чому', async () => {
    const { user } = openPage('/create');
    await screen.findByLabelText('Title');
    const calls = vi.spyOn(globalThis, 'fetch');

    await user.click(publish());

    expect(await screen.findByText('Enter the title')).toBeVisible();
    expect(screen.getByText('Enter the text')).toBeVisible();
    expect(screen.getByText('Choose a photo', { selector: 'p' })).toBeVisible();
    expect(calls).not.toHaveBeenCalled();
  });

  it('кнопки форматують виділений текст', async () => {
    const { user } = openPage('/create');
    await screen.findByLabelText('Title');
    const editor = writeText('<p>Some words</p>');
    act(() => void editor.commands.selectAll());
    const tool = (name: string) => screen.getByRole('button', { name });

    await user.click(tool('Bold'));
    expect(tool('Bold')).toHaveAttribute('aria-pressed', 'true');
    await user.click(tool('Italic'));
    await user.click(tool('Bulleted list'));
    expect(editor.getHTML()).toBe(
      '<ul><li><p><strong><em>Some words</em></strong></p></li></ul>',
    );

    await user.click(tool('Bulleted list'));
    await user.click(tool('Heading'));
    vi.spyOn(window, 'prompt').mockReturnValue('example.com');
    await user.click(tool('Link'));
    expect(editor.getHTML()).toMatch(/^<h2><a .*href="https:\/\/example.com"/);
  });

  it('ліміт рахує без тегів', async () => {
    const { user } = openPage('/create');
    await screen.findByLabelText('Title');
    writeText(`<p>${'<strong>a</strong> <em>b</em> '.repeat(20)}</p>`);

    await user.click(publish());

    expect(
      await screen.findByText('Text must be 100-4000 characters'),
    ).toBeVisible();
  });

  it('після помилки сервера форма лишається заповненою', async () => {
    server.use(
      http.post('/api/articles', () =>
        apiError(400, 'Check the form', { title: 'Bad title' }),
      ),
    );
    const { user, path } = openPage('/create');
    await fill(user);

    await user.click(publish());

    expect(await screen.findByText('Bad title')).toBeVisible();
    expect(screen.getByLabelText('Title')).toHaveValue('My title');
    expect(screen.getByLabelText('Text')).toHaveTextContent(text);
    expect(screen.getByAltText('Selected')).toBeInTheDocument();
    expect(path()).toBe('/create');
  });

  it('відкривається в модалці і не губить текст від випадкового кліку', async () => {
    const { user } = openPage('/articles');
    const [button] = await screen.findAllByRole('button', {
      name: 'Create an article',
    });
    await user.click(button!);
    const dialog = await screen.findByRole('dialog', {
      name: 'Create an article',
    });
    await user.type(within(dialog).getByLabelText('Title'), 'Draft');

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await user.click(screen.getByTestId('backdrop'));
    expect(within(dialog).getByLabelText('Title')).toHaveValue('Draft');

    confirm.mockReturnValue(true);
    await user.keyboard('{Escape}');
    expect(dialog).not.toBeInTheDocument();
  });
});

describe('Редагування статті', () => {
  const mine = { ...fullArticle(1, text), author: anna };

  it('з профілю відкриває заповнену форму і зберігає зміни', async () => {
    signedIn();
    server.use(
      http.get('/api/users/anna', () =>
        HttpResponse.json({ ...anna, articlesCount: 1 }),
      ),
      http.get('/api/users/anna/articles', () =>
        pageOf([{ ...article(1), author: anna }]),
      ),
      http.get('/api/articles/article-1', () => HttpResponse.json(mine)),
      http.get('/api/articles/article-1/recommended', () =>
        HttpResponse.json([]),
      ),
      http.patch('/api/articles/article-1', () => HttpResponse.json(mine)),
    );
    const { user, path } = openPage('/profile');
    await user.click(
      await screen.findByRole('link', { name: 'Edit: Title 1' }),
    );

    expect(await screen.findByLabelText('Title')).toHaveValue('Title 1');
    expect(screen.getByLabelText('Publication date')).toHaveValue('2026-12-27');
    await user.type(screen.getByLabelText('Title'), '!');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(path()).toBe('/articles/article-1'));
    expect(await screen.findByText('Changes saved')).toBeInTheDocument();
  });

  it('чужу статтю редагувати не можна', async () => {
    signedIn();
    server.use(
      http.get('/api/articles/article-1', () =>
        HttpResponse.json(fullArticle(1)),
      ),
    );
    openPage('/articles/article-1/edit');

    expect(await screen.findByText('Page not found')).toBeVisible();
  });
});

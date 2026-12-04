import { rhcConnect, subManagerRegister, shellQuote } from '../constants';

describe('shellQuote', () => {
  it('passes shell-safe values through unchanged', () => {
    expect(shellQuote('activation-key-1')).toBe('activation-key-1');
    expect(shellQuote('123456')).toBe('123456');
    expect(shellQuote('my_key.v2-beta')).toBe('my_key.v2-beta');
  });

  it('single-quotes values containing spaces', () => {
    expect(shellQuote('my key')).toBe("'my key'");
  });

  it('single-quotes values containing command separators', () => {
    expect(shellQuote('foo; echo pwned')).toBe("'foo; echo pwned'");
    expect(shellQuote('foo && bar')).toBe("'foo && bar'");
    expect(shellQuote('foo | bar')).toBe("'foo | bar'");
  });

  it('single-quotes values containing command substitutions', () => {
    expect(shellQuote('$(reboot)')).toBe("'$(reboot)'");
    expect(shellQuote('`reboot`')).toBe("'`reboot`'");
  });

  it('escapes embedded single quotes', () => {
    expect(shellQuote("o'brien")).toBe("'o'\\''brien'");
  });

  it('quotes empty values so they cannot disappear', () => {
    expect(shellQuote('')).toBe("''");
  });

  it('quotes values containing newlines', () => {
    expect(shellQuote('foo\nbar')).toBe("'foo\nbar'");
  });

  it('quotes values ending with a line terminator', () => {
    expect(shellQuote('foo\n')).toBe("'foo\n'");
    expect(shellQuote('foo\r')).toBe("'foo\r'");
    expect(shellQuote('foo\r\n')).toBe("'foo\r\n'");
  });
});

describe('rhcConnect', () => {
  it('generates the expected command for a safe activation key name', () => {
    expect(rhcConnect({ name: 'activation-key-1' }, '123456')).toBe(
      'rhc connect --activation-key activation-key-1 --organization 123456',
    );
  });

  it('safely quotes an activation key name containing shell metacharacters', () => {
    expect(rhcConnect({ name: 'foo; echo pwned' }, '123456')).toBe(
      "rhc connect --activation-key 'foo; echo pwned' --organization 123456",
    );
  });

  it('safely quotes an activation key name containing command substitution', () => {
    expect(rhcConnect({ name: 'key-$(rm -rf /)' }, '123456')).toBe(
      "rhc connect --activation-key 'key-$(rm -rf /)' --organization 123456",
    );
  });

  it('safely quotes an activation key name containing a single quote', () => {
    expect(rhcConnect({ name: "o'brien" }, '123456')).toBe(
      "rhc connect --activation-key 'o'\\''brien' --organization 123456",
    );
  });

  it('safely quotes an orgId containing shell metacharacters', () => {
    expect(rhcConnect({ name: 'activation-key-1' }, '123 456')).toBe(
      "rhc connect --activation-key activation-key-1 --organization '123 456'",
    );
    expect(rhcConnect({ name: 'activation-key-1' }, '123; reboot')).toBe(
      "rhc connect --activation-key activation-key-1 --organization '123; reboot'",
    );
  });

  it('throws when the activation key is missing or has no name', () => {
    expect(() => rhcConnect(undefined, '123456')).toThrow(
      'rhcConnect requires an activation key with a name',
    );
    expect(() => rhcConnect({}, '123456')).toThrow(
      'rhcConnect requires an activation key with a name',
    );
    expect(() => rhcConnect({ name: '' }, '123456')).toThrow(
      'rhcConnect requires an activation key with a name',
    );
  });
});

describe('subManagerRegister', () => {
  it('generates the expected command for a safe activation key name', () => {
    expect(subManagerRegister({ name: 'activation-key-1' }, '123456')).toBe(
      'subscription-manager register --activationkey activation-key-1 --org 123456',
    );
  });

  it('safely quotes an activation key name containing shell metacharacters', () => {
    expect(subManagerRegister({ name: 'foo; echo pwned' }, '123456')).toBe(
      "subscription-manager register --activationkey 'foo; echo pwned' --org 123456",
    );
  });

  it('safely quotes an activation key name containing backticks', () => {
    expect(subManagerRegister({ name: 'key-`reboot`' }, '123456')).toBe(
      "subscription-manager register --activationkey 'key-`reboot`' --org 123456",
    );
  });

  it('safely quotes an orgId containing shell metacharacters', () => {
    expect(subManagerRegister({ name: 'activation-key-1' }, '123 456')).toBe(
      "subscription-manager register --activationkey activation-key-1 --org '123 456'",
    );
    expect(
      subManagerRegister({ name: 'activation-key-1' }, '123; reboot'),
    ).toBe(
      "subscription-manager register --activationkey activation-key-1 --org '123; reboot'",
    );
  });

  it('throws when the activation key is missing or has no name', () => {
    expect(() => subManagerRegister(undefined, '123456')).toThrow(
      'subManagerRegister requires an activation key with a name',
    );
    expect(() => subManagerRegister({ name: '' }, '123456')).toThrow(
      'subManagerRegister requires an activation key with a name',
    );
  });
});
